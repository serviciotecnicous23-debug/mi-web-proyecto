import { useEffect, useState, type FormEvent } from "react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { HojaDeCuenta } from "@/components/pagina/pagina";
import { ArrowRight, CheckCircle, Link2Off, MailCheck, MailOpen } from "lucide-react";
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

  const marca = { "data-testid": "verificar-email", "data-estado": estado };
  if (estado === "cargando") return <HojaDeCuenta icono={MailOpen} titulo="Un momento…" texto="Estamos confirmando tu correo." role="status" {...marca} />;
  if (estado === "listo") {
    return (
      <HojaDeCuenta
        icono={CheckCircle} tono="bien" titulo="¡Tu correo está confirmado!" {...marca}
        texto={siguiente?.inscrita ? "Tu lección te espera donde la dejaste." : "Ahora sigue tu inscripción en la academia. Es gratis y toma unos dos minutos."}
      >
        <a href={loginUrl(siguiente?.ruta ?? "/academia")} className="pg-boton" data-todo data-testid="verificar-seguir">
          <span>{siguiente?.inscrita ? "Seguir estudiando" : "Inscribirme en la academia"}</span> <ArrowRight aria-hidden />
        </a>
        <div className="pg-pie"><Link href="/" className="pg-enlace">Ir al inicio</Link></div>
      </HojaDeCuenta>
    );
  }
  return (
    <HojaDeCuenta icono={Link2Off} tono="mal" titulo="Este enlace no sirve" texto={error || "Ábrelo otra vez desde el correo que te enviamos, o pide uno nuevo."} {...marca}>
      <PedirOtro />
      <div className="pg-pie"><Link href="/login" className="pg-enlace">Entrar a mi cuenta</Link></div>
    </HojaDeCuenta>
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
      <p className="pg-aviso" data-tono="bien" role="status">
        <MailCheck aria-hidden /> <span>Si ese correo tiene una cuenta por confirmar, el enlace nuevo ya va en camino. Mira también en «spam».</span>
      </p>
    );
  }
  return (
    <form onSubmit={pedir} className="pg-campos">
      <div className="grid gap-2">
        <label htmlFor="correo-otro">Tu correo</label>
        <Input id="correo-otro" type="email" autoComplete="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
      </div>
      <button type="submit" className="pg-boton" disabled={estado === "enviando"}>{estado === "enviando" ? "Enviando…" : "Enviarme otro enlace"}</button>
      {estado === "error" && <p className="pg-aviso" data-tono="mal" role="alert">No se pudo. Espera un momento e intenta otra vez.</p>}
    </form>
  );
}
