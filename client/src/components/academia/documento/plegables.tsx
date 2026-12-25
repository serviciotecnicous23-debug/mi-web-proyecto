// Un documento largo por partes (25-dic-2026; el reglamento y la declaración de fe): cada parte se abre al tocarla, se
// abren todas de una vez para leerlo de corrido y un enlace con «#parte» llega a la suya, ya abierta.
import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import "@/components/academia/campus.css";
import "@/components/academia/salon/salon.css";
import "./documento.css";

export function usePartes(ids: readonly string[], primera?: string) {
  const deLaDireccion = () => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    return ids.includes(h) ? h : null;
  };
  const [abiertas, setAbiertas] = useState<ReadonlySet<string>>(() => new Set([deLaDireccion() ?? primera].filter((x): x is string => !!x)));
  useEffect(() => {
    const llegar = () => {
      const h = deLaDireccion();
      if (!h) return;
      setAbiertas((a) => new Set([...a, h]));
      window.setTimeout(() => document.getElementById(h)?.scrollIntoView({ block: "start" }), 60);
    };
    llegar();
    window.addEventListener("hashchange", llegar);
    return () => window.removeEventListener("hashchange", llegar);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const todas = ids.every((id) => abiertas.has(id));
  return {
    abierta: (id: string) => abiertas.has(id),
    poner: (id: string, si: boolean) =>
      setAbiertas((a) => {
        if (a.has(id) === si) return a;
        const b = new Set(a);
        if (si) b.add(id);
        else b.delete(id);
        return b;
      }),
    todas,
    alternar: () => setAbiertas(new Set(todas ? [] : ids)),
  };
}
type Partes = ReturnType<typeof usePartes>;

/** El título de las partes, con el botón que las abre o las cierra todas. */
export function CabezaPartes({ id, titulo, partes, testId }: { id: string; titulo: string; partes: Partes; testId?: string }) {
  return (
    <div className="sa-titulo">
      <h2 id={id}>{titulo}</h2>
      <button type="button" className="sa-ver" onClick={partes.alternar} data-testid={testId}>
        <span>{partes.todas ? "Cerrar todo" : "Abrir todo"}</span> {partes.todas ? <ChevronsDownUp aria-hidden /> : <ChevronsUpDown aria-hidden />}
      </button>
    </div>
  );
}

export function Parte({ id, marca, titulo, partes, testId, children }: { id: string; /** Su número o su ícono. */ marca: ReactNode; titulo: string; partes: Partes; testId?: string; children: ReactNode }) {
  return (
    <details id={id} className="sa-tarjeta sa-detalle dc-parte" open={partes.abierta(id)} onToggle={(e) => partes.poner(id, e.currentTarget.open)} data-testid={testId}>
      <summary><i aria-hidden>{marca}</i> <span role="heading" aria-level={3}>{titulo}</span> <ChevronDown aria-hidden /></summary>
      <div className="dc-dentro">{children}</div>
    </details>
  );
}
