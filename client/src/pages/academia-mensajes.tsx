// Mis mensajes y la cartelera (13-dic-2026, pedido de Luis; docs/academia-mensajes.md; rediseñada el 25-dic): lo que la
// academia o su mentor le escribe a cada alumno y los anuncios para todos, cada cosa en su pestaña. Al abrirla, los
// mensajes quedan leídos; con #cartelera se abre la cartelera.
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { BellRing, ChevronRight, HeartHandshake, Inbox, Mail, Megaphone } from "lucide-react";
import { Layout } from "@/components/layout";
import { Volver } from "@/components/volver";
import { loginUrl } from "@/lib/login-redirect";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando } from "@/components/academia/ui";
import { marcarMensajesLeidos, noLlego, useCartelera, useMisMensajes } from "@/components/academia/api";
import { NoCargo, ParteNoCargo } from "@/components/academia/pagina-cerrada";
import { TarjetaAnuncio } from "@/components/academia/cartelera";
import { fecha, hace } from "@/components/academia/seguimiento";
import type { MensajeVista, TipoMensaje } from "@shared/academia-mensajes";
import "@/components/academia/salon/salon.css";
import "@/components/academia/mensajes.css";

const TIPOS: Record<TipoMensaje, { icono: typeof Mail; nombre: string }> = {
  mensaje: { icono: Mail, nombre: "Mensaje" },
  recordatorio: { icono: BellRing, nombre: "Recordatorio" },
  animo: { icono: HeartHandshake, nombre: "Una palabra de ánimo" },
};

function Mensaje({ m, nuevo }: { m: MensajeVista; nuevo: boolean }) {
  const t = TIPOS[m.tipo] ?? TIPOS.mensaje;
  return (
    <li className="sa-tarjeta me-mensaje" data-tipo={m.tipo} data-nuevo={nuevo || undefined} data-testid={`mensaje-${m.id}`}>
      <div className="me-arriba">
        <i aria-hidden><t.icono /></i>
        <div className="flex-1 min-w-0">
          <p className="me-de"><span>{m.de}</span> <span>{m.cargo}</span></p>
          <p className="me-cuando"><span>{t.nombre}</span> · <time dateTime={m.fecha} title={fecha(m.fecha)}>{hace(m.fecha)}</time></p>
        </div>
        {nuevo && <span className="me-nuevo">Nuevo</span>}
      </div>
      <h3>{m.titulo}</h3>
      <p className="me-texto">{m.texto}</p>
      {/* un recordatorio o un ánimo invitan a seguir: el botón lleva adonde se sigue */}
      {m.tipo !== "mensaje" && <Link href="/academia/salon" className="sa-boton" data-tono={nuevo ? undefined : "suave"}><span>Seguir con mi materia</span> <ChevronRight aria-hidden /></Link>}
    </li>
  );
}

const enCartelera = () => typeof window !== "undefined" && window.location.hash === "#cartelera";

export default function AcademiaMensajes() {
  useTituloAcademia("Mensajes y anuncios");
  const qc = useQueryClient();
  const mensajes = useMisMensajes();
  const cartelera = useCartelera();
  const [parte, setParte] = useState<"mensajes" | "cartelera">(() => (enCartelera() ? "cartelera" : "mensajes"));
  // los que llegaron sin leer siguen marcados «Nuevo» mientras la página está abierta
  const [nuevos, setNuevos] = useState<Set<number> | null>(null);
  const marcados = useRef(false);
  useEffect(() => {
    if (!mensajes.data || marcados.current || parte !== "mensajes") return;
    marcados.current = true;
    const sinLeer = mensajes.data.filter((m) => !m.leido).map((m) => m.id);
    setNuevos(new Set(sinLeer));
    if (sinLeer.length) {
      marcarMensajesLeidos(sinLeer)
        .then(() => qc.invalidateQueries({ queryKey: ["academia", "cartelera"] }))
        .catch(() => undefined);
    }
  }, [mensajes.data, parte, qc]);
  useEffect(() => {
    const cambio = () => setParte(enCartelera() ? "cartelera" : "mensajes");
    window.addEventListener("hashchange", cambio);
    return () => window.removeEventListener("hashchange", cambio);
  }, []);

  if (mensajes.isLoading) return <Cargando />;
  if (noLlego(mensajes)) return <NoCargo q={mensajes} volver={{ a: "/academia/salon", texto: "Mi salón" }} />;
  if (mensajes.error?.status === 401) {
    return (
      <Layout>
        <div className="sa max-w-xl mx-auto px-4 pt-6 pb-16">
          <Volver a="/academia" texto="Academia" />
          <div className="sa-tarjeta mt-4 p-6 text-center">
            <h1 className="titulo-academia text-2xl">Mensajes y anuncios</h1>
            <Mail className="w-9 h-9 mx-auto mt-4 text-ac-fuego" aria-hidden />
            <p className="mt-3 font-semibold">Entra con tu cuenta para ver tus mensajes de la academia.</p>
            <a href={loginUrl("/academia/mensajes")} className="sa-boton mt-4"><span>Entrar</span></a>
          </div>
        </div>
      </Layout>
    );
  }
  const lista = mensajes.data ?? [];
  const anuncios = cartelera.data?.anuncios ?? [];
  const porLeer = nuevos ? 0 : lista.filter((m) => !m.leido).length;
  return (
    <Layout>
      <div className="sa max-w-3xl mx-auto px-4 pt-6 pb-14">
        <div className="mb-3"><Volver a="/academia/salon" texto="Mi salón" /></div>
        <h1 className="titulo-academia text-3xl md:text-4xl">Mensajes y anuncios</h1>
        <div className="sa-segmentos mt-4" role="tablist" aria-label="Mensajes y anuncios">
          <button type="button" role="tab" aria-selected={parte === "mensajes"} onClick={() => setParte("mensajes")} data-testid="mensajes-tab-mios">
            <Inbox aria-hidden /> <span>Para mí</span>{porLeer > 0 && <small className="me-cuenta">{porLeer}</small>}
          </button>
          <button type="button" role="tab" aria-selected={parte === "cartelera"} onClick={() => setParte("cartelera")} data-testid="mensajes-tab-cartelera">
            <Megaphone aria-hidden /> <span>Cartelera</span>{anuncios.length > 0 && <small>{anuncios.length}</small>}
          </button>
        </div>
        {parte === "mensajes" ? (
          <section className="mt-4" aria-label="Tus mensajes" data-testid="mis-mensajes">
            {!mensajes.data ? (
              <p className="sa-vacio" role="alert">{mensajes.error?.message}</p>
            ) : lista.length ? (
              <ul className="grid gap-3">{lista.map((m) => <Mensaje key={m.id} m={m} nuevo={!!nuevos?.has(m.id)} />)}</ul>
            ) : (
              <p className="sa-vacio" data-testid="mensajes-vacio">Todavía no tienes mensajes. Cuando la academia te escriba, lo verás aquí y en la campana de avisos.</p>
            )}
          </section>
        ) : (
          <section className="mt-4 grid gap-3" aria-label="Cartelera" data-testid="cartelera-completa">
            {cartelera.isLoading ? <p className="py-10 text-center text-muted-foreground">Cargando…</p> : !cartelera.data ? <ParteNoCargo q={cartelera} /> : anuncios.length ? anuncios.map((a) => <TarjetaAnuncio key={a.id} a={a} />) : <p className="sa-vacio">No hay anuncios por ahora.</p>}
          </section>
        )}
      </div>
    </Layout>
  );
}
