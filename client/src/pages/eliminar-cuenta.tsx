// Eliminar la cuenta, abierta a todos: Google Play pide una página web donde se vea cómo se elimina la cuenta de la
// aplicación, qué se borra, qué se queda y por cuánto tiempo, también para quien ya no la tiene instalada o no puede
// entrar. Lo que dice aquí es lo que hace server/account-deletion.ts: si cambia uno, cambia el otro.
import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, DatabaseBackup, Loader2, LogIn, Send, ShieldCheck, Trash2, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EliminarCuenta } from "@/components/cuenta/eliminar-cuenta";
import { Pagina, Portada } from "@/components/pagina/pagina";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";

const SE_BORRA: Array<[que: string, detalle: string]> = [
  ["Tus datos", "Nombre, usuario, correo, teléfono, foto, biografía, cargo, país y redes."],
  ["Lo que publicaste", "En la comunidad, el club de lectura, el muro de oración, las regiones, las iglesias y los grupos."],
  ["Tus conversaciones", "Los mensajes privados, las amistades y los avisos."],
  ["Tu academia", "La matrícula, el avance, las prácticas, los exámenes, los certificados de la academia y el carné."],
  ["Tu estudio personal", "Las notas, los resaltados, los planes y lo leído en la Biblia."],
  ["Tu lugar en el ministerio", "La ficha ministerial, tu iglesia, lo que pediste, cómo llegaste y tus guiones de la radio."],
  ["Tus juegos", "La partida, la casa y los puntos."],
  ["Tus visitas", "Qué días y a qué hora entraste, cuánto tiempo estuviste y en qué partes de la web."],
  ["Tu uso de la aplicación", "Con qué correo estás en la prueba y cuántos días la abriste."],
];

const SE_QUEDA: Array<[que: string, detalle: string]> = [
  ["Las ofrendas", "El monto y la fecha, porque la contabilidad lo exige."],
  ["Los certificados de cursos y las asistencias", "Para el historial del ministerio."],
  ["Las denuncias y los registros de seguridad", "Para cuidar a las demás personas."],
];

function Lista({ titulo, icono: Icono, filas }: { titulo: string; icono: LucideIcon; filas: Array<[string, string]> }) {
  return (
    <section className="pg-tarjeta">
      <h2 className="pg-h2"><Icono aria-hidden="true" /> {titulo}</h2>
      <ul className="grid gap-3.5">
        {filas.map(([que, detalle]) => (
          <li key={que} className="text-[15px]/5.5"><b className="block">{que}</b> <span className="text-(--pg-texto-2)">{detalle}</span></li>
        ))}
      </ul>
    </section>
  );
}

function Paso({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-(--pg-pri-suave) text-[15px] font-extrabold text-(--pg-pri-texto)" aria-hidden="true">{n}</span>
      <span className="pt-1 text-[15.5px]/6">{children}</span>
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
      <div className="pg-aviso" data-tono="bien" role="status" data-testid="eliminar-pedido-listo">
        <CheckCircle2 aria-hidden="true" />
        <div>
          <b className="block text-[17px]">Recibimos tu pedido</b>
          <p className="mt-1">Te escribiremos a tu correo para confirmar que eres tú. Después borramos la cuenta y te avisamos.</p>
        </div>
      </div>
    );
  }
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    pedir.mutate();
  };
  return (
    <form onSubmit={enviar} className="pg-campos" data-testid="eliminar-form">
      <div className="grid gap-2">
        <label htmlFor="eliminar-nombre">Tu nombre</label>
        <Input id="eliminar-nombre" autoComplete="name" required maxLength={120} value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <label htmlFor="eliminar-correo">El correo de tu cuenta</label>
        <Input id="eliminar-correo" type="email" autoComplete="email" required maxLength={200} value={correo} onChange={(e) => setCorreo(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <label htmlFor="eliminar-nota">Algo más que debamos saber (si quieres)</label>
        <Textarea id="eliminar-nota" rows={3} maxLength={1000} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Tu nombre de usuario, por ejemplo" />
      </div>
      {pedir.isError && <p className="pg-aviso" data-tono="mal" role="alert">No se pudo enviar. Revisa el correo y tu conexión, y vuelve a intentarlo.</p>}
      <button type="submit" className="pg-boton" disabled={pedir.isPending} data-testid="eliminar-pedir">
        {pedir.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />} Pedir que la eliminen
      </button>
      <p className="pg-texto">Lo hacemos en 30 días como máximo, contados desde que lo pides.</p>
    </form>
  );
}

export default function EliminarCuentaPage() {
  const { user } = useAuth();
  return (
    <Pagina ancho="ancha">
      <Portada icono={Trash2} titulo="Eliminar tu cuenta"
        texto="Tu cuenta de Avivando el Fuego es la misma en la página y en la aplicación: si la eliminas en una, se elimina en las dos. No se puede deshacer." />
      <div className="pg-dos">
        {user ? (
          <EliminarCuenta rol={user.role} enSuPagina />
        ) : (
          <section className="pg-tarjeta">
            <h2 className="pg-h2">Hazlo tú, en un minuto</h2>
            <ol className="grid gap-3">
              <Paso n={1}>Entra con tu cuenta, aquí o en la aplicación.</Paso>
              <Paso n={2}>Abre «Mi perfil» y baja hasta «Eliminar mi cuenta».</Paso>
              <Paso n={3}>Escribe tu contraseña y confirma. Se borra en ese momento.</Paso>
            </ol>
            <Link href={loginUrl("/eliminar-cuenta")} className="pg-boton mt-5" data-todo data-testid="eliminar-entrar"><LogIn aria-hidden="true" /> Entrar para eliminarla</Link>
          </section>
        )}
        <section className="pg-tarjeta">
          <h2 className="pg-h2">¿No puedes entrar?</h2>
          <PedirloPorEscrito />
        </section>
        <Lista titulo="Lo que se borra" icono={Trash2} filas={SE_BORRA} />
        <div className="grid gap-4">
          <Lista titulo="Lo que se queda, sin tu nombre" icono={ShieldCheck} filas={SE_QUEDA} />
          <section className="pg-tarjeta">
            <h2 className="pg-h2"><DatabaseBackup aria-hidden="true" /> Las copias de seguridad</h2>
            <p>Van cifradas y solo se abren si algo se daña. Tus datos pueden seguir ahí hasta 13 meses, y después se borran solos.</p>
          </section>
        </div>
      </div>
    </Pagina>
  );
}
