// «¿Qué quieres estudiar?»: busca en el catálogo (/academia/catalogo?q=…). Está en la portada y en el salón.
import { useState } from "react";
import { useLocation } from "wouter";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BuscarAcademia({ id, className = "" }: { /** Uno por página, para su etiqueta. */ id: string; className?: string }) {
  const [, navegar] = useLocation();
  const [t, setT] = useState("");
  return (
    <form
      role="search"
      onSubmit={(ev) => {
        ev.preventDefault();
        navegar(t.trim() ? `/academia/catalogo?q=${encodeURIComponent(t.trim())}` : "/academia/catalogo");
      }}
      className={`relative ${className}`}
      data-guia="buscar"
      data-testid="academia-buscar"
    >
      <label htmlFor={id} className="sr-only">¿Qué quieres estudiar?</label>
      <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" aria-hidden="true" />
      <input
        id={id}
        type="search"
        value={t}
        onChange={(ev) => setT(ev.target.value)}
        placeholder="¿Qué quieres estudiar?"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={80}
        className="block w-full h-12 rounded-full border border-border bg-background/85 pl-12 pr-24 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-ac-foco"
      />
      {/* el botón va dentro de un contenedor fijo: .fire-btn-primary pone position: relative */}
      <span className="absolute right-1.5 top-1/2 -translate-y-1/2">
        <Button type="submit" size="sm" className="fire-btn-primary rounded-full h-9 px-4">Buscar</Button>
      </span>
    </form>
  );
}
