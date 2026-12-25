import { useEffect, useState, type FormEvent } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { SelectorIdiomaEnEsquina } from "@/components/SelectorIdioma";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ArrowRight, CheckCircle, Loader2, MailCheck, XCircle } from "lucide-react";
import { loginUrl } from "@/lib/login-redirect";

type Estado = "cargando" | "listo" | "error" | "sin-codigo";
type Siguiente = { ruta: string; inscrita: boolean };

/**
 * La página del enlace que confirma el correo. (24-dic-2026) Al confirmarlo ofrece un solo paso, el que le toca:
 * inscribirse en la academia o seguir estudiando. Si el enlace venció, aquí mismo se pide otro.
 */
export default function VerifyEmailPage() {
  const codigo = new URLSearchParams(window.location.search).get("token");
  const [estado, setEstado] = useState<Estado>(codigo ? "cargando" : "sin-codigo");
  const [error, setError] = useState("");
  const [siguiente, setSiguiente] = useState<Siguiente | null>(null);

  useEffect(() => {
    if (!codigo) return;
    let viva = true;
    (async () => {
      try {
        const res = await fetch("/api/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: codigo }),
        });
        const datos = await res.json().catch(() => null);
        if (!viva) return;
        if (res.ok) setSiguiente(datos?.siguiente ?? null);
        else setError(datos?.message || "No pudimos confirmar tu correo.");
        setEstado(res.ok ? "listo" : "error");
      } catch {
        if (!viva) return;
        setError("No hay conexión. Intenta otra vez.");
        setEstado("error");
      }
    })();
    return () => {
      viva = false;
    };
  }, [codigo]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <SelectorIdiomaEnEsquina />
      <Card className="w-full max-w-md">
        <CardContent className="pt-6 text-center" data-testid="verificar-email" data-estado={estado}>
          {estado === "cargando" && (
            <>
              <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
              <h1 className="text-xl font-bold mb-2">Un momento…</h1>
              <p className="text-muted-foreground">Estamos confirmando tu correo.</p>
            </>
          )}

          {estado === "listo" && (
            <>
              <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">¡Tu correo está confirmado!</h1>
              <p className="text-muted-foreground mb-5">
                {siguiente?.inscrita ? "Tu lección te espera donde la dejaste." : "Ahora sigue tu inscripción en la academia. Es gratis y toma unos dos minutos."}
              </p>
              <a href={loginUrl(siguiente?.ruta ?? "/academia")} data-testid="verificar-seguir">
                <Button className="fire-btn-primary h-12 w-full gap-2 text-base">
                  {siguiente?.inscrita ? "Seguir estudiando" : "Inscribirme en la academia"} <ArrowRight className="w-5 h-5" />
                </Button>
              </a>
              <Link href="/" className="mt-3 inline-flex min-h-11 items-center text-sm text-muted-foreground underline">Ir al inicio</Link>
            </>
          )}

          {(estado === "error" || estado === "sin-codigo") && (
            <>
              <XCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
              <h1 className="text-xl font-bold mb-2">Este enlace no sirve</h1>
              <p className="text-muted-foreground mb-5">{error || "Ábrelo otra vez desde el correo que te enviamos, o pide uno nuevo."}</p>
              <PedirOtro />
              <Link href="/login" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground underline">
                <ArrowLeft className="w-4 h-4" /> Entrar a mi cuenta
              </Link>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/** Pedir otro enlace con el correo de la cuenta. No dice si ese correo tiene cuenta (server/routes.ts). */
function PedirOtro() {
  const [correo, setCorreo] = useState("");
  const [estado, setEstado] = useState<"" | "enviando" | "enviado" | "error">("");
  async function pedir(e: FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    const ok = await fetch("/api/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: correo }),
    }).then((r) => r.ok, () => false);
    setEstado(ok ? "enviado" : "error");
  }
  if (estado === "enviado") {
    return (
      <p className="flex items-start gap-2 rounded-lg border border-border bg-muted/50 p-3 text-left text-sm" role="status">
        <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-green-600" /> <span>Si ese correo tiene una cuenta por confirmar, el enlace nuevo ya va en camino. Mira también en «spam».</span>
      </p>
    );
  }
  return (
    <form onSubmit={pedir} className="space-y-2 text-left">
      <label htmlFor="correo-otro" className="text-sm font-medium">Tu correo</label>
      <Input id="correo-otro" type="email" autoComplete="email" required className="h-12 text-[16px]" value={correo} onChange={(e) => setCorreo(e.target.value)} />
      <Button type="submit" className="fire-btn-primary h-12 w-full" disabled={estado === "enviando"}>{estado === "enviando" ? "Enviando…" : "Enviarme otro enlace"}</Button>
      {estado === "error" && <p className="text-sm text-red-600 dark:text-red-400" role="alert">No se pudo. Espera un momento e intenta otra vez.</p>}
    </form>
  );
}
