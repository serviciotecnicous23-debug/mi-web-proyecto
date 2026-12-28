import type { ReactNode } from "react";
import { ScrollText } from "lucide-react";
import { Link } from "wouter";
import { Pagina, Portada } from "@/components/pagina/pagina";

export type LegalSection = { id: string; title: string; body: ReactNode };

/** Página de texto legal (privacidad, términos): el índice arriba, plegado en el teléfono, y las secciones numeradas. */
export function LegalPage({ title, updated, intro, sections }: { title: ReactNode; updated: string; intro: ReactNode; sections: LegalSection[] }) {
  return (
    <Pagina>
      <Portada icono={ScrollText} titulo={title} texto={intro} />
      <details className="pg-tarjeta group">
        <summary className="pg-h2 -my-2 flex min-h-11 cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
          Contenido <span className="text-(--pg-pri-texto) transition-transform group-open:rotate-45" aria-hidden="true">+</span>
        </summary>
        <ol className="mt-2 grid sm:grid-cols-2">
          {sections.map((s, i) => (
            <li key={s.id}><a href={`#${s.id}`} className="pg-enlace w-full">{i + 1}. {s.title}</a></li>
          ))}
        </ol>
      </details>
      {sections.map((s, i) => (
        <section key={s.id} id={s.id} className="pg-tarjeta scroll-mt-24">
          <h2 className="pg-h2"><span className="text-(--pg-pri-texto)">{i + 1}</span> {s.title}</h2>
          <div className="legal-body pg-texto space-y-3">{s.body}</div>
        </section>
      ))}
      <p className="pg-texto text-center">
        <span className="block">Última actualización: {updated}</span>
        <span className="block">¿Preguntas? Escríbenos desde <Link href="/contacto" className="font-bold text-(--pg-pri-texto) underline">Contacto</Link>.</span>
      </p>
    </Pagina>
  );
}
