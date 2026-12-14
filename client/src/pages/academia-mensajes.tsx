// Mis mensajes y la cartelera (13-dic-2026, pedido de Luis; docs/academia-mensajes.md): lo que la academia le escribe
// a cada alumno (mensajes y recordatorios) y los anuncios para todos. Al abrirla, los mensajes quedan leídos.
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { BellRing, Inbox, Mail, Megaphone } from "lucide-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Volver } from "@/components/volver";
import { loginUrl } from "@/lib/login-redirect";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando } from "@/components/academia/ui";
import { marcarMensajesLeidos, useCartelera, useMisMensajes } from "@/components/academia/api";
import { TarjetaAnuncio } from "@/components/academia/cartelera";
import { fecha, hace } from "@/components/academia/seguimiento";
import type { MensajeVista } from "@shared/academia-mensajes";

function TarjetaMensaje({ m, nuevo, i }: { m: MensajeVista; nuevo: boolean; i: number }) {
  const quieto = useReducedMotion();
  const Icono = m.tipo === "recordatorio" ? BellRing : Mail;
  return (
    <motion.article
      initial={quieto ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: quieto ? 0 : Math.min(i, 6) * 0.05, ease: "easeOut" }}
      className={`rounded-2xl border p-4 ${nuevo ? "border-orange-500/50 bg-orange-500/[0.06]" : "border-border bg-card"}`}
      data-testid={`mensaje-${m.id}`}
    >
      <div className="flex items-center gap-2 text-xs">
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${m.tipo === "recordatorio" ? "bg-amber-400/20 text-amber-800 dark:text-amber-200" : "bg-orange-500/15 text-orange-700 dark:text-orange-300"}`}>
          <Icono className="w-3.5 h-3.5" aria-hidden="true" /> {m.tipo === "recordatorio" ? "Recordatorio" : "Mensaje"}
        </span>
        {nuevo && <span className="rounded-full bg-orange-600 text-white px-2 py-0.5 font-bold">Nuevo</span>}
        <time className="ml-auto text-muted-foreground" dateTime={m.fecha} title={fecha(m.fecha)}>
          {hace(m.fecha)}
        </time>
      </div>
      <h3 className="font-semibold text-lg leading-snug mt-2">{m.titulo}</h3>
      <p className="mt-1 whitespace-pre-line break-words leading-relaxed">{m.texto}</p>
      <p className="mt-3 text-sm text-muted-foreground">
        {m.de} · {m.cargo}
      </p>
    </motion.article>
  );
}

export default function AcademiaMensajes() {
  useTituloAcademia("Mensajes y anuncios");
  const qc = useQueryClient();
  const mensajes = useMisMensajes();
  const cartelera = useCartelera();
  // los que llegaron sin leer siguen marcados «Nuevo» mientras la página está abierta
  const [nuevos, setNuevos] = useState<Set<number> | null>(null);
  const marcados = useRef(false);
  useEffect(() => {
    if (!mensajes.data || marcados.current) return;
    marcados.current = true;
    const sinLeer = mensajes.data.filter((m) => !m.leido).map((m) => m.id);
    setNuevos(new Set(sinLeer));
    if (sinLeer.length) {
      marcarMensajesLeidos(sinLeer)
        .then(() => qc.invalidateQueries({ queryKey: ["academia", "cartelera"] }))
        .catch(() => undefined);
    }
  }, [mensajes.data, qc]);
  // al llegar desde «Ver todo» de la cartelera, ir a ella cuando ya está dibujada
  useEffect(() => {
    if (window.location.hash === "#cartelera" && cartelera.data && mensajes.data) {
      document.getElementById("cartelera")?.scrollIntoView({ block: "start" });
    }
  }, [cartelera.data, mensajes.data]);

  if (mensajes.isLoading) return <Cargando />;
  if (mensajes.error?.status === 401) {
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <Mail className="w-12 h-12 mx-auto text-orange-500" aria-hidden="true" />
          <p className="text-lg mt-4 mb-6">Entra con tu cuenta para ver tus mensajes de la academia.</p>
          <a href={loginUrl("/academia/mensajes")}>
            <Button className="fire-btn-primary h-12 px-7">Entrar</Button>
          </a>
        </div>
      </Layout>
    );
  }
  const lista = mensajes.data ?? [];
  const anuncios = cartelera.data?.anuncios ?? [];
  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 pt-6 pb-16 space-y-8">
        <Volver a="/academia/salon" texto="Mi salón" />
        <header>
          <p className="data-label text-orange-600 dark:text-orange-300">Academia Avivando el Fuego</p>
          <h1 className="titulo-academia text-3xl md:text-4xl mt-1">Mensajes y anuncios</h1>
          <p className="text-muted-foreground mt-1.5">Lo que la academia te escribe a ti y los anuncios para todos los alumnos.</p>
        </header>

        <section aria-labelledby="mis-mensajes" data-testid="mis-mensajes">
          <h2 id="mis-mensajes" className="font-display text-xl font-bold flex items-center gap-2">
            <Inbox className="w-5 h-5 text-orange-600 dark:text-orange-300" aria-hidden="true" /> Tus mensajes
          </h2>
          {mensajes.error ? (
            <p className="mt-3 text-sm text-red-600 dark:text-red-400">{mensajes.error.message}</p>
          ) : lista.length ? (
            <div className="mt-3 space-y-3">
              {lista.map((m, i) => (
                <TarjetaMensaje key={m.id} m={m} nuevo={!!nuevos?.has(m.id)} i={i} />
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-2xl border border-dashed p-5 text-sm text-muted-foreground" data-testid="mensajes-vacio">
              Todavía no tienes mensajes. Cuando la academia te escriba, lo verás aquí y en la campana de avisos.
            </p>
          )}
        </section>

        <section id="cartelera" className="scroll-mt-20" aria-labelledby="cartelera-titulo" data-testid="cartelera-completa">
          <h2 id="cartelera-titulo" className="font-display text-xl font-bold flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-orange-600 dark:text-orange-300" aria-hidden="true" /> Cartelera
          </h2>
          {anuncios.length ? (
            <div className="mt-3 space-y-3">
              {anuncios.map((a) => (
                <TarjetaAnuncio key={a.id} a={a} />
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">No hay anuncios por ahora.</p>
          )}
        </section>
      </div>
    </Layout>
  );
}
