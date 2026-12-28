import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "wouter";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { CheckCircle, KeyRound, Link2Off, Loader2 } from "lucide-react";
import { CampoClave } from "@/components/pagina/clave";
import { HojaDeCuenta } from "@/components/pagina/pagina";
import { useToast } from "@/hooks/use-toast";

// (las mismas 8 letras que al registrarse y al cambiarla desde «Mi perfil»)
const resetSchema = z.object({
  newPassword: z.string().min(8, "Mínimo 8 caracteres"),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

export default function ResetPasswordPage() {
  const { toast } = useToast();
  const params = new URLSearchParams(window.location.search);
  const token = params.get("token");
  const [success, setSuccess] = useState(false);
  const [usuario, setUsuario] = useState("");
  const [loading, setLoading] = useState(false);
  /** Por qué no sirve el enlace (incompleto, usado o vencido): se dice en la página, con el botón de pedir otro. */
  const [noSirve, setNoSirve] = useState(token ? "" : "Enlace inválido. Solicita un nuevo enlace de restablecimiento.");

  const form = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  async function onSubmit(data: z.infer<typeof resetSchema>) {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: data.newPassword }),
      });
      const body = await res.json();
      if (res.status === 400 && /enlace/i.test(body?.message ?? "")) return setNoSirve(body.message);
      if (!res.ok) {
        throw new Error(body?.message || "Error al restablecer contraseña");
      }
      setUsuario(body.usuario ?? "");
      setSuccess(true);
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Error al restablecer",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  if (noSirve) {
    return (
      <HojaDeCuenta icono={Link2Off} tono="mal" titulo="Este enlace no sirve" texto={noSirve} role="alert">
        <Link href="/forgot-password" className="pg-boton" data-todo>Solicitar nuevo enlace</Link>
      </HojaDeCuenta>
    );
  }

  if (success) {
    return (
      <HojaDeCuenta icono={CheckCircle} tono="bien" titulo="Contraseña restablecida" texto="Tu contraseña fue actualizada exitosamente. Ya puedes iniciar sesión." role="status">
        <Link href="/login" state={{ usuario }} className="pg-boton" data-todo>Entrar</Link>
      </HojaDeCuenta>
    );
  }

  return (
    <HojaDeCuenta icono={KeyRound} titulo="Nueva contraseña" texto="Ingresa tu nueva contraseña">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="pg-campos">
          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nueva contraseña</FormLabel>
                <FormControl><CampoClave placeholder="Mínimo 8 caracteres" autoComplete="new-password" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirmar contraseña</FormLabel>
                <FormControl><CampoClave placeholder="Repite la contraseña" autoComplete="new-password" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <button type="submit" className="pg-boton" disabled={loading}>
            {loading && <Loader2 className="animate-spin" aria-hidden />} <span>Guardar mi contraseña nueva</span>
          </button>
        </form>
      </Form>
    </HojaDeCuenta>
  );
}
