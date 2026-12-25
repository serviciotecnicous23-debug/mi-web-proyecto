import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { AnuncioPortada } from "@/components/home/anuncio";
import { MemberToday } from "@/components/home/MemberToday";
import { CierreVisita, PortadaVisita } from "@/components/home/PortadaVisita";
import { useQuery } from "@tanstack/react-query";
import { useEvents } from "@/hooks/use-portada";
import { enLaApp } from "@/lib/en-la-app";
import { PublicDonationSection } from "@/components/PublicDonationSection";

type AgendaItem = { key: string; d: string; t: string; s: string; href: string };

const RADIO_AGENDA_ITEM: AgendaItem = { key: "radio", d: "24/7", t: "Adoración y prédicas en vivo", s: "Avivando el Fuego Radio", href: "/radio" };

/** Las próximas actividades reales (eventos y oración), no ejemplos fijos. */
function useUpcomingAgenda(): AgendaItem[] {
  const { data: events = [] } = useEvents();
  const { data: prayers = [] } = useQuery<any[] | null>({ queryKey: ["/api/prayer-activities"] });
  const now = Date.now();
  const upcoming = [
    ...((events as any[]) || [])
      .filter((e) => e.isPublished !== false && new Date(e.eventDate).getTime() >= now)
      .map((e) => ({ date: new Date(e.eventDate), title: e.title as string, place: (e.location as string) || "", href: "/eventos", key: `e${e.id}` })),
    ...((prayers as any[]) || [])
      .filter((p) => p.isActive && p.scheduledDate && new Date(p.scheduledDate).getTime() >= now)
      .map((p) => ({ date: new Date(p.scheduledDate), title: p.title as string, place: "Oración", href: "/oracion", key: `p${p.id}` })),
  ]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 2);
  const items: AgendaItem[] = upcoming.map((u) => ({
    key: u.key,
    d: u.date.toLocaleDateString("es", { weekday: "short" }).replace(".", "").slice(0, 3).toUpperCase(),
    t: u.title.trim(),
    s: [
      u.date.toLocaleDateString("es", { day: "numeric", month: "short" }),
      u.date.toLocaleTimeString("es", { hour: "numeric", minute: "2-digit" }),
      u.place,
    ].filter(Boolean).join(" · "),
    href: u.href,
  }));
  if (items.length === 0) {
    items.push({ key: "pronto", d: "PRÓX", t: "Pronto anunciaremos nuevas actividades", s: "Mira la cartelera del ministerio", href: "/eventos" });
  }
  return [...items, RADIO_AGENDA_ITEM];
}

/** "Apoya el ministerio": lo ven visitantes y miembros. */
function DonationSection() {
  return (
    <section className="py-12 md:py-24">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <span className="glass-pill inline-block mb-5 text-xs">Apoyo</span>
          <h2 className="heading-display font-display text-5xl md:text-6xl">
            Apoya el <span className="fire-text">ministerio</span>
          </h2>
          <p className="text-muted-foreground mt-4 max-w-xl mx-auto">
            Tu generosidad hace posible que el fuego del evangelio siga llegando a más personas.
          </p>
        </div>
        <PublicDonationSection />
      </div>
    </section>
  );
}

export default function Home() {
  const agenda = useUpcomingAgenda();
  const { user, isLoading } = useAuth();

  // Con cuenta, Inicio es "Hoy": lo personal primero (lectura, desafíos, clases, lo que
  // viene) y el apoyo al ministerio. Quien llega sin cuenta ve su portada: qué es esto y cómo
  // registrarse en la academia (24-dic).
  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-[70vh]" aria-busy="true" />
      </Layout>
    );
  }
  if (user) {
    return (
      <Layout>
        <AnuncioPortada />
        <MemberToday agenda={agenda} />
        {!enLaApp() && <DonationSection />}
      </Layout>
    );
  }

  return (
    <Layout>
      <AnuncioPortada />
      <PortadaVisita agenda={agenda} />
      {!enLaApp() && <DonationSection />}
      <CierreVisita />
    </Layout>
  );
}
