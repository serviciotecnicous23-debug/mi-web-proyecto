// El buscador de las portadas (catálogo y recursos): dentro del paisaje, con su lupa, el botón de borrar y la tecla «/»,
// que lleva a él desde cualquier parte de la página (como en los sitios profesionales) si no se está escribiendo.
import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import "./plan.css";

export function BuscadorDePortada({ id, etiqueta, ayuda, texto, alEscribir, alEntrar }: {
  /** También es su identificador para las pruebas; el botón de borrar es `<id>-borrar`. */
  id: string;
  etiqueta: string;
  ayuda: string;
  texto: string;
  alEscribir: (t: string) => void;
  /** Al tocar el buscador (para bajar solo entonces lo que hace falta). */
  alEntrar?: () => void;
}) {
  const entrada = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const alTeclear = (ev: KeyboardEvent) => {
      if (ev.key !== "/" || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const t = ev.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable='true']")) return;
      ev.preventDefault();
      entrada.current?.focus();
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, []);
  return (
    <div className="pl-buscar">
      <label htmlFor={id} className="sr-only">{etiqueta}</label>
      <Search aria-hidden />
      <input
        ref={entrada}
        id={id}
        type="search"
        value={texto}
        onChange={(ev) => alEscribir(ev.target.value)}
        onFocus={alEntrar}
        onKeyDown={(ev) => { if (ev.key === "Escape" && texto) { ev.preventDefault(); alEscribir(""); } }}
        placeholder={ayuda}
        autoComplete="off"
        enterKeyHint="search"
        maxLength={80}
        data-testid={id}
      />
      {texto ? (
        <button type="button" onClick={() => { alEscribir(""); entrada.current?.focus(); }} aria-label="Borrar la búsqueda" data-testid={`${id}-borrar`}><X aria-hidden /></button>
      ) : (
        <kbd aria-hidden>/</kbd>
      )}
    </div>
  );
}
