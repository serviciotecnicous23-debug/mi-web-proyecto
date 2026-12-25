// La cartelera del salón y el botón de los mensajes (13-dic-2026, pedido de Luis; docs/academia-mensajes.md).
// Visible pero sin estorbar: en el salón van un anuncio en un renglón (el fijado, primero) y el aviso de los mensajes
// nuevos; todo lo demás está en /academia/mensajes.
import { Link } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { ChevronRight, CircleAlert, ExternalLink, Mail, Megaphone, PartyPopper } from "lucide-react";
import type { AnuncioVista, TipoAnuncio } from "@shared/academia-mensajes";
import { useCartelera } from "@/components/academia/api";
import { hace } from "@/components/academia/seguimiento";

export const ESTILO_ANUNCIO: Record<TipoAnuncio, { icono: typeof Megaphone; nombre: string; chip: string; borde: string }> = {
  anuncio: {
    icono: Megaphone,
    nombre: "Anuncio",
    chip: "bg-ac-pri-suave text-ac-pri-texto",
    borde: "border-ac-pri/25",
  },
  aviso: {
    icono: CircleAlert,
    nombre: "Aviso importante",
    chip: "bg-ac-mal-f text-ac-mal-t",
    borde: "border-ac-mal-b/40",
  },
  celebracion: {
    icono: PartyPopper,
    nombre: "Celebración",
    chip: "bg-ac-casi-f text-ac-casi-t",
    borde: "border-ac-oro/40",
  },
};

/** Un enlace de un anuncio: una página de la web (con el router) o una dirección de afuera (en otra pestaña). */
function EnlaceAnuncio({ href }: { href: string }) {
  const clase = "inline-flex items-center gap-1 text-sm font-semibold text-ac-pri-texto hover:underline py-3 -my-3";
  return href.startsWith("/") ? (
    <Link href={href} className={clase}>
      Abrir <ChevronRight className="w-4 h-4" aria-hidden="true" />
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={clase}>
      Abrir <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
    </a>
  );
}

/** Un anuncio completo: en la página de los mensajes y en el panel. */
export function TarjetaAnuncio({ a, children }: { a: AnuncioVista; children?: React.ReactNode }) {
  const e = ESTILO_ANUNCIO[a.tipo] ?? ESTILO_ANUNCIO.anuncio;
  const Icono = e.icono;
  return (
    <article className={`relative flex gap-3 rounded-2xl border ${e.borde} bg-card p-4`} data-testid={`anuncio-${a.id}`}>
      <span className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${e.chip}`} aria-hidden="true">
        <Icono className="w-[18px] h-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug">
          {a.titulo}
          {/* (con palabra y no con una chincheta: su forma se parece a una cruz) */}
          {a.fijado && <span className="ml-1.5 align-middle rounded-full bg-ac-pri-suave text-ac-pri-texto text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5">Fijado</span>}
        </p>
        <p className="text-sm text-muted-foreground mt-0.5 whitespace-pre-line break-words">{a.texto}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>
            {a.cargo} · {hace(a.desde)}
          </span>
          {a.enlace && <EnlaceAnuncio href={a.enlace} />}
        </div>
        {children}
      </div>
    </article>
  );
}

/** El botón de los mensajes en el encabezado del salón, con cuántos hay sin leer. */
export function BotonMensajes() {
  const quieto = useReducedMotion();
  const sinLeer = useCartelera().data?.sinLeer ?? 0;
  return (
    <Link
      href="/academia/mensajes"
      className="relative shrink-0 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 transition flex items-center justify-center ring-1 ring-white/15"
      aria-label={sinLeer > 0 ? `Mis mensajes: ${sinLeer} sin leer` : "Mis mensajes"}
      data-testid="salon-mensajes"
    >
      <Mail className="w-5 h-5 text-orange-100" aria-hidden="true" />
      {sinLeer > 0 && (
        <motion.span
          key={sinLeer}
          initial={quieto ? false : { scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 18 }}
          className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#de431d] text-white text-[11px] font-bold leading-5 text-center ring-2 ring-[#2b2040]"
          aria-hidden="true"
        >
          {sinLeer > 9 ? "9+" : sinLeer}
        </motion.span>
      )}
    </Link>
  );
}

/**
 * La cartelera del salón, en un renglón (22-dic): el anuncio fijado o el más nuevo, y el aviso de los mensajes sin leer.
 * Se lee entera en «Mensajes y anuncios»; aquí no tapa las materias. Nada, si no hay ni uno ni otro.
 */
export function CarteleraSalon() {
  const q = useCartelera();
  const d = q.data;
  if (!d || (!d.anuncios.length && !d.sinLeer)) return null;
  const a = d.anuncios[0];
  const e = a ? (ESTILO_ANUNCIO[a.tipo] ?? ESTILO_ANUNCIO.anuncio) : null;
  const Icono = e?.icono ?? Megaphone;
  return (
    <section className="sa-avisos !mt-3" aria-label="Cartelera" data-testid="salon-cartelera">
      {d.sinLeer > 0 && (
        <Link href="/academia/mensajes" className="sa-aviso" data-tono="fuego" data-testid="cartelera-mensajes-nuevos">
          <i aria-hidden="true"><Mail /></i>
          <span>{d.sinLeer === 1 ? "Tienes 1 mensaje nuevo de la academia" : `Tienes ${d.sinLeer} mensajes nuevos de la academia`}</span>
          <ChevronRight aria-hidden="true" />
        </Link>
      )}
      {a && (
        <Link href="/academia/mensajes#cartelera" className="sa-aviso" data-testid="cartelera-ver-todo">
          <i className={e!.chip} aria-hidden="true"><Icono /></i>
          <span>
            <span className="block text-[12px] font-bold text-ac-pri-texto">{d.anuncios.length > 1 ? `Cartelera: ${d.anuncios.length} anuncios` : "Cartelera"}</span>
            <span className="line-clamp-2">{a.titulo}</span>
          </span>
          <ChevronRight aria-hidden="true" />
        </Link>
      )}
    </section>
  );
}
