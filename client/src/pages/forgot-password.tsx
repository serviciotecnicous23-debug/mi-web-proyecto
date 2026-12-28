import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { KeyRound, Loader2, MailCheck } from "lucide-react";
import { HojaDeCuenta } from "@/components/pagina/pagina";
import { useToast } from "@/hooks/use-toast";
import { useCorreoActivo } from "@/lib/correo";
import { usuarioQueTrae } from "@/lib/usuario-sugerido";

const forgotSchema = z.object({
  email: z.string().trim().email("Correo electrónico inválido"),
});

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const correoActivo = useCorreoActivo();
  // lo que tenía puesto al entrar: su usuario (con varias cuentas en un correo, dice cuál es) o su correo, que ya no lo escribe
  const [usuario] = useState(usuarioQueTrae);

  const form = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: usuario.includes("@") ? usuario : "" },
  });

  async function onSubmit(data: z.infer<typeof forgotSchema>) {
    setLoading(true);
    try {
      const res = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, usuario }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || "Error al enviar solicitud");
      }
      setSent(true);
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Error al enviar solicitud",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  const volver = <Link href="/login" state={{ usuario }} className="pg-enlace">Volver a iniciar sesión</Link>;

  if (sent) {
    return (
      <HojaDeCuenta
        icono={MailCheck} tono="bien" titulo="Revisa tu correo" role="status"
        texto="Si la cuenta existe, enviaremos instrucciones para restablecer tu contraseña."
      >
        <div className="pg-pie">
          <p>Mira también en «spam» o «no deseado».</p>
          {volver}
        </div>
      </HojaDeCuenta>
    );
  }

  return (
    <HojaDeCuenta
      icono={KeyRound} titulo="Olvidé mi contraseña"
      texto={correoActivo === false
        ? "Por ahora la web no puede enviar correos."
        : "Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña"}
    >
      {correoActivo === false ? (
        <div className="pg-campos text-center" data-testid="olvide-sin-correo">
          <p className="pg-texto">Escríbenos en Contacto con tu nombre de usuario y el correo de tu cuenta, y te ayudamos a entrar de nuevo.</p>
          <Link href="/contacto?asunto=otro" className="pg-boton">Escribir en Contacto</Link>
        </div>
      ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="pg-campos">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Correo electrónico</FormLabel>
                  <FormControl>
                    <Input type="email" inputMode="email" autoComplete="email" autoCapitalize="none" placeholder="tu@correo.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <button type="submit" className="pg-boton" disabled={loading}>
              {loading && <Loader2 className="animate-spin" aria-hidden />} Enviarme el enlace
            </button>
          </form>
        </Form>
      )}
      <div className="pg-pie">{volver}</div>
    </HojaDeCuenta>
  );
}
