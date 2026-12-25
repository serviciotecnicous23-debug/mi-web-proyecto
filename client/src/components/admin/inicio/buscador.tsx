// El buscador del panel: una persona, un curso, un evento, un mensaje o una parte del panel, desde un solo campo. Con el
// teclado: las flechas eligen, Enter abre y Escape cierra; la tecla «/» lleva al campo desde cualquier parte del inicio.
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Calendar, ChevronRight, GraduationCap, LayoutDashboard, Mail, Search, X, type LucideIcon } from "lucide-react";
import { buscarEnElPanel, type Buscable, type ClaseResultado } from "@/lib/buscar-panel";
import { marcar, terminos } from "@shared/buscar-texto";

export type Encontrable = Buscable & { dibujo?: () => ReactNode };
const ICONO: Record<ClaseResultado, LucideIcon> = { persona: Search, curso: GraduationCap, evento: Calendar, mensaje: Mail, parte: LayoutDashboard };

export function BuscadorPanel({ cosas, alAbrir }: { cosas: Encontrable[]; alAbrir: (clase: ClaseResultado, id: string) => void }) {
  const [q, setQ] = useState("");
  const [abierto, setAbierto] = useState(false);
  const [actual, setActual] = useState(0);
  const campo = useRef<HTMLInputElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const id = useId();
  const grupos = useMemo(() => buscarEnElPanel(q, cosas), [q, cosas]);
  const lista = grupos.flatMap((g) => g.items);
  const palabras = terminos(q);
  const buscando = q.trim().length >= 2;
  const visible = abierto && buscando;

  useEffect(() => setActual(0), [q]);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const en = e.target as HTMLElement | null;
      if (e.key !== "/" || e.ctrlKey || e.metaKey || en?.closest("input,textarea,select,[contenteditable='true']")) return;
      e.preventDefault();
      campo.current?.focus();
    };
    const afuera = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener("keydown", tecla);
    document.addEventListener("pointerdown", afuera);
    return () => {
      document.removeEventListener("keydown", tecla);
      document.removeEventListener("pointerdown", afuera);
    };
  }, []);

  const abrir = (x: Encontrable | undefined) => {
    if (!x) return;
    setAbierto(false);
    setQ("");
    campo.current?.blur();
    alAbrir(x.clase, x.id);
  };
  let n = -1;
  return (
    <div ref={caja} className="ig-buscador">
      <Search aria-hidden="true" />
      <input
        ref={campo}
        type="search"
        role="combobox"
        aria-expanded={visible}
        aria-controls={`${id}-lista`}
        aria-activedescendant={visible && lista.length ? `${id}-${actual}` : undefined}
        aria-autocomplete="list"
        aria-label="Buscar en el panel"
        placeholder="Busca una persona, un curso…"
        autoComplete="off"
        enterKeyHint="search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setAbierto(true);
        }}
        onFocus={() => setAbierto(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            if (q) setQ("");
            else campo.current?.blur();
          } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setAbierto(true);
            if (lista.length) setActual((a) => (a + (e.key === "ArrowDown" ? 1 : lista.length - 1)) % lista.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            abrir(lista[actual]);
          }
        }}
        data-testid="buscador-panel"
      />
      {q ? <button type="button" className="ig-borrar" onClick={() => { setQ(""); campo.current?.focus(); }} aria-label="Borrar lo escrito"><X aria-hidden="true" /></button> : <kbd aria-hidden="true">/</kbd>}
      {visible && (
        <div className="ig-resultados" id={`${id}-lista`} role="listbox" aria-label="Resultados" data-testid="buscador-resultados">
          {!grupos.length && <p>No hay nada con «{q.trim()}». Prueba con otra palabra, un correo o un teléfono.</p>}
          {grupos.map((g) => (
            <div key={g.clase} role="group" aria-label={g.nombre}>
              <h4 aria-hidden="true">{g.nombre}{g.total > g.items.length && <small>{` ${g.items.length} de ${g.total}`}</small>}</h4>
              {g.items.map((x) => {
                n += 1;
                const i = n;
                const Icono = ICONO[x.clase];
                return (
                  <button
                    key={`${x.clase}-${x.id}`}
                    id={`${id}-${i}`}
                    type="button"
                    role="option"
                    aria-selected={i === actual}
                    tabIndex={-1}
                    onPointerMove={() => setActual(i)}
                    onClick={() => abrir(x)}
                    data-testid={`resultado-${x.clase}-${x.id}`}
                  >
                    {x.dibujo?.() ?? <i aria-hidden="true"><Icono /></i>}
                    <span>
                      <b>{marcar(x.titulo, palabras).map((p, k) => (p.m ? <mark key={k}>{p.t}</mark> : p.t))}</b>
                      {x.detalle && <small>{x.detalle}</small>}
                    </span>
                    <ChevronRight aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
