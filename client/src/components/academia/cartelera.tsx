// La cartelera del salón y el botón de los mensajes (13-dic-2026, pedido de Luis; docs/academia-mensajes.md).
// Visible pero sin estorbar: en el salón van hasta dos anuncios (los fijados primero) y el aviso de los mensajes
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
    chip: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
    borde: "border-orange-500/25",
  },
  aviso: {
    icono: CircleAlert,
    nombre: "Aviso importante",
    chip: "bg-red-500/15 text-red-700 dark:text-red-300",
    borde: "border-red-500/35",
  },
  celebracion: {
    icono: PartyPopper,
    nombre: "Celebración",
    chip: "bg-amber-400/20 text-amber-800 dark:text-amber-200",
    borde: "border-amber-400/40",
  },
};

/** Un enlace de un anuncio: una página de la web (con el router) o una dirección de afuera (en otra pestaña). */
function EnlaceAnuncio({ href }: { href: string }) {
  const clase = "inline-flex items-center gap-1 text-sm font-semibold text-orange-700 dark:text-orange-300 hover:underline py-3 -my-3";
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

/** Un anuncio: en el salón, corto (dos líneas); en la página de los mensajes y en el panel, completo. */
export function TarjetaAnuncio({ a, compacto = false, children }: { a: AnuncioVista; compacto?: boolean; children?: React.ReactNode }) {
  const e = ESTILO_ANUNCIO[a.tipo] ?? ESTILO_ANUNCIO.anuncio;
  const Icono = e.icono;
  return (
    <article className={`relative flex gap-3 ${compacto ? "" : `rounded-2xl border ${e.borde} bg-card p-4`}`} data-testid={`anuncio-${a.id}`}>
      <span className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${e.chip}`} aria-hidden="true">
        <Icono className="w-[18px] h-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug">
          {a.titulo}
          {/* (con palabra y no con una chincheta: su forma se parece a una cruz) */}
          {a.fijado && <span className="ml-1.5 align-middle rounded-full bg-orange-500/15 text-orange-700 dark:text-orange-300 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5">Fijado</span>}
        </p>
        <p className={`text-sm text-muted-foreground mt-0.5 whitespace-pre-line break-words ${compacto ? "line-clamp-2" : ""}`}>{a.texto}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>
            {a.cargo} · {hace(a.desde)}
          </span>
          {!compacto && a.enlace && <EnlaceAnuncio href={a.enlace} />}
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
          className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-orange-500 text-white text-[11px] font-bold leading-5 text-center ring-2 ring-[#2a1207]"
          aria-hidden="true"
        >
          {sinLeer > 9 ? "9+" : sinLeer}
        </motion.span>
      )}
    </Link>
  );
}

/** La cartelera del salón: hasta dos anuncios y el aviso de los mensajes nuevos (nada, si no hay ni uno ni otro). */
export function CarteleraSalon() {
  const q = useCartelera();
  const d = q.data;
  if (!d || (!d.anuncios.length && !d.sinLeer)) return null;
  // en el teléfono, uno solo (el fijado o el más nuevo); en una pantalla grande, dos
  const visibles = d.anuncios.slice(0, 2);
  return (
    <section className="mt-4 rounded-2xl border border-border/70 bg-card/70 p-3.5 md:p-4" aria-labelledby="salon-cartelera" data-testid="salon-cartelera">
      <div className="flex items-center justify-between gap-2">
        <h2 id="salon-cartelera" className="data-label flex items-center gap-1.5 text-orange-700 dark:text-orange-300">
          <Megaphone className="w-3.5 h-3.5" aria-hidden="true" /> Cartelera
        </h2>
        {d.anuncios.length > 0 && (
          <Link href="/academia/mensajes#cartelera" className="text-xs font-semibold text-orange-700 dark:text-orange-300 hover:underline py-3 -my-3" data-testid="cartelera-ver-todo">
            {d.anuncios.length > 1 ? `Ver los ${d.anuncios.length}` : "Ver todo"}
          </Link>
        )}
      </div>
      {visibles.length > 0 && (
        <ul className="mt-2.5 space-y-3">
          {visibles.map((a, i) => (
            <li key={a.id} className={i > 0 ? "hidden md:block" : undefined}>
              <TarjetaAnuncio a={a} compacto />
            </li>
          ))}
        </ul>
      )}
      {d.sinLeer > 0 && (
        <Link
          href="/academia/mensajes"
          className={`${visibles.length ? "mt-3" : "mt-2.5"} flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-white px-3.5 min-h-11 text-sm font-semibold shadow-sm active:scale-[0.99] transition`}
          data-testid="cartelera-mensajes-nuevos"
        >
          <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">{d.sinLeer === 1 ? "Tienes 1 mensaje nuevo de la academia" : `Tienes ${d.sinLeer} mensajes nuevos de la academia`}</span>
          <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </Link>
      )}
    </section>
  );
}
