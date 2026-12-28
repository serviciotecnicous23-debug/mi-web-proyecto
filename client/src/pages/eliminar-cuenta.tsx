// Eliminar la cuenta, abierta a todos: Google Play pide una página web donde se vea cómo se elimina la cuenta de la
// aplicación, qué se borra, qué se queda y por cuánto tiempo, también para quien ya no la tiene instalada o no puede
// entrar. Lo que dice aquí es lo que hace server/account-deletion.ts: si cambia uno, cambia el otro.
import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, DatabaseBackup, Loader2, LogIn, Send, ShieldCheck, Trash2, type LucideIcon } from "lucide-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EliminarCuenta } from "@/components/cuenta/eliminar-cuenta";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";

const SE_BORRA: Array<[que: string, detalle: string]> = [
  ["Tus datos", "Nombre, usuario, correo, teléfono, foto, biografía, cargo, país y redes."],
  ["Lo que publicaste", "En la comunidad, el club de lectura, el muro de oración, las regiones, las iglesias y los grupos."],
  ["Tus conversaciones", "Los mensajes privados, las amistades y los avisos."],
  ["Tu academia", "La matrícula, el avance, las prácticas, los exámenes, los certificados de la academia y el carné."],
  ["Tu estudio personal", "Las notas, los resaltados, los planes y lo leído en la Biblia."],
  ["Tu lugar en el ministerio", "La ficha ministerial, tu iglesia, lo que pediste y cómo llegaste."],
  ["Tus juegos", "La partida, la casa y los puntos."],
  ["Tus visitas", "Qué días y a qué hora entraste, cuánto tiempo estuviste y en qué partes de la web."],
  ["Tu uso de la aplicación", "Con qué correo te anotaste para probarla y cuántos días la abriste."],
];

const SE_QUEDA: Array<[que: string, detalle: string]> = [
  ["Las ofrendas", "El monto y la fecha, porque la contabilidad lo exige."],
  ["Los certificados de cursos y las asistencias", "Para el historial del ministerio."],
  ["Las denuncias y los registros de seguridad", "Para cuidar a las demás personas."],
];

const TARJETA = "rounded-3xl bg-card/90 p-6 shadow-[0_18px_50px_-28px_rgb(70_35_10/0.45)] dark:shadow-none md:p-8";

function Lista({ titulo, icono: Icono, filas, tono }: { titulo: string; icono: LucideIcon; filas: Array<[string, string]>; tono: string }) {
  return (
    <section className={TARJETA}>
      <h2 className="flex items-center gap-3 text-xl font-bold">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${tono}`}><Icono className="h-5 w-5" aria-hidden="true" /></span>
        {titulo}
      </h2>
      <ul className="mt-5 space-y-3.5">
        {filas.map(([que, detalle]) => (
          <li key={que} className="text-[15px] leading-snug">
            <b className="block">{que}</b>
            <span className="text-muted-foreground">{detalle}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Paso({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/12 text-sm font-bold text-primary" aria-hidden="true">{n}</span>
      <span className="pt-0.5">{children}</span>
    </li>
  );
}

/** Para quien no puede entrar: el pedido le llega a la Administración, que confirma por el correo de la cuenta y la borra. */
function PedirloPorEscrito() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [nota, setNota] = useState("");
  const pedir = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nombre.trim(),
          email: correo.trim(),
          subject: "cuenta",
          content: ["Pido que eliminen mi cuenta y mis datos.", nota.trim()].filter(Boolean).join("\n\n"),
        }),
      });
      if (!res.ok) throw new Error("No se pudo enviar");
    },
  });
  if (pedir.isSuccess) {
    return (
      <div className="flex gap-3" role="status" data-testid="eliminar-pedido-listo">
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-green-600" aria-hidden="true" />
        <div>
          <b className="block text-lg">Recibimos tu pedido</b>
          <p className="mt-1 text-muted-foreground">Te escribiremos a tu correo para confirmar que eres tú. Después borramos la cuenta y te avisamos.</p>
        </div>
      </div>
    );
  }
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    pedir.mutate();
  };
  return (
    <form onSubmit={enviar} className="space-y-4" data-testid="eliminar-form">
      <div className="space-y-1.5">
        <label htmlFor="eliminar-nombre" className="text-sm font-semibold">Tu nombre</label>
        <Input id="eliminar-nombre" autoComplete="name" required maxLength={120} value={nombre} onChange={(e) => setNombre(e.target.value)} className="h-12" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="eliminar-correo" className="text-sm font-semibold">El correo de tu cuenta</label>
        <Input id="eliminar-correo" type="email" autoComplete="email" required maxLength={200} value={correo} onChange={(e) => setCorreo(e.target.value)} className="h-12" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="eliminar-nota" className="text-sm font-semibold">Algo más que debamos saber (si quieres)</label>
        <Textarea id="eliminar-nota" rows={3} maxLength={1000} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Tu nombre de usuario, por ejemplo" />
      </div>
      {pedir.isError && <p className="text-sm font-medium text-destructive" role="alert">No se pudo enviar. Revisa el correo y tu conexión, y vuelve a intentarlo.</p>}
      <Button type="submit" size="lg" className="h-12 w-full gap-2" disabled={pedir.isPending} data-testid="eliminar-pedir">
        {pedir.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />} Pedir que la eliminen
      </Button>
      <p className="text-sm text-muted-foreground">Lo hacemos en 30 días como máximo, contados desde que lo pides.</p>
    </form>
  );
}

export default function EliminarCuentaPage() {
  const { user } = useAuth();
  return (
    <Layout>
      <section className="section-aurora pb-10 pt-14 md:pb-14 md:pt-20">
        <div className="mx-auto max-w-5xl px-4">
          <h1 className="heading-display font-display text-4xl md:text-6xl">
            Eliminar tu <span className="fire-text">cuenta</span>
          </h1>
          <p className="mt-5 max-w-2xl text-muted-foreground md:text-lg">
            Tu cuenta de Avivando el Fuego es la misma en la página y en la aplicación: si la eliminas en una, se elimina en las dos. No se puede deshacer.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-5 px-4 pb-24 md:grid-cols-2">
        {user ? (
          <EliminarCuenta rol={user.role} enSuPagina />
        ) : (
          <section className={TARJETA}>
            <h2 className="text-xl font-bold">Hazlo tú, en un minuto</h2>
            <ol className="mt-5 space-y-3">
              <Paso n={1}>Entra con tu cuenta, aquí o en la aplicación.</Paso>
              <Paso n={2}>Abre «Mi perfil» y baja hasta «Eliminar mi cuenta».</Paso>
              <Paso n={3}>Escribe tu contraseña y confirma. Se borra en ese momento.</Paso>
            </ol>
            <Button asChild size="lg" className="mt-6 h-12 w-full gap-2">
              <Link href={loginUrl("/eliminar-cuenta")} data-testid="eliminar-entrar"><LogIn className="h-4 w-4" aria-hidden="true" /> Entrar para eliminarla</Link>
            </Button>
          </section>
        )}
        <section className={TARJETA}>
          <h2 className="mb-5 text-xl font-bold">¿No puedes entrar?</h2>
          <PedirloPorEscrito />
        </section>
        <Lista titulo="Lo que se borra" icono={Trash2} filas={SE_BORRA} tono="bg-red-500/12 text-red-600 dark:text-red-400" />
        <div className="space-y-5">
          <Lista titulo="Lo que se queda, sin tu nombre" icono={ShieldCheck} filas={SE_QUEDA} tono="bg-sky-500/12 text-sky-700 dark:text-sky-400" />
          <section className={TARJETA}>
            <h2 className="flex items-center gap-3 text-xl font-bold">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400"><DatabaseBackup className="h-5 w-5" aria-hidden="true" /></span>
              Las copias de seguridad
            </h2>
            <p className="mt-4 text-[15px] text-muted-foreground">Van cifradas y solo se abren si algo se daña. Tus datos pueden seguir ahí hasta 13 meses, y después se borran solos.</p>
          </section>
        </div>
      </div>
    </Layout>
  );
}
