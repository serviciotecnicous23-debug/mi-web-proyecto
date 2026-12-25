// «¿Qué quieres estudiar?»: busca en el catálogo (/academia/catalogo?q=…). Está en la portada y en el salón.
import { useState } from "react";
import { useLocation } from "wouter";
import { Search } from "lucide-react";
import "@/components/academia/salon/salon.css";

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
      className={`sa-buscar ${className}`}
      data-guia="buscar"
      data-testid="academia-buscar"
    >
      <label htmlFor={id} className="sr-only">¿Qué quieres estudiar?</label>
      <Search aria-hidden />
      <input
        id={id}
        type="search"
        value={t}
        onChange={(ev) => setT(ev.target.value)}
        placeholder="¿Qué quieres estudiar?"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={80}
      />
      <button type="submit" className="sa-boton">Buscar</button>
    </form>
  );
}
