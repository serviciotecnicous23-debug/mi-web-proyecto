/**
 * Piezas de pantalla que comparten el templo y la ciudad: la ventana con su título, el versículo
 * y los números con el formato de la región.
 */
import { useEffect, useRef } from "react";
import { ArrowLeft, X } from "lucide-react";
import { Ico } from "./iconos";
import "./templo.css";
import "./ventanas.css";

export const fmt = (n: number) => Math.floor(n).toLocaleString("es-419");

/** «hace 5 min», «hace 2 h», «hace 3 días». */
export function hace(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return "ahora";
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return `hace ${d} ${d === 1 ? "día" : "días"}`;
}

/** La portada pintada de un juego en chiquito, junto a su nombre: «mesa-domino», «juego-muro». */
export function Portadita({ id, tam = 44 }: { id: string; tam?: number }) {
  return <img src={`/arte-juegos/v1/${id}.webp`} alt="" width={tam} height={tam} loading="lazy" className="tpl-portadita" style={{ width: tam, height: tam }} />;
}

/** La pintura de la cabecera de una ventana (client/public/arte-juegos/v1/ventanas; docs/arte-de-los-juegos.md). */
export const pintura = (nombre: string) => (nombre.startsWith("/") ? nombre : `/arte-juegos/v1/ventanas/${nombre}.webp`);

/**
 * La ventana del juego. Con `arte`, arriba va su pintura con el título encima: al bajar, la pintura se recoge y queda
 * la barra con el nombre y el botón de cerrar, siempre a mano. `sobre` es la línea chica de encima del título y
 * `foco`, qué parte de la pintura se ve cuando la ventana es muy ancha.
 */
export function Card({
  children, title, sobre, onClose, wide, ancha, testid, arte, foco, baja, atras,
}: {
  children: React.ReactNode;
  title?: React.ReactNode;
  sobre?: React.ReactNode;
  onClose?: () => void;
  wide?: boolean;
  ancha?: boolean;
  testid?: string;
  arte?: string;
  foco?: string;
  /** La pintura más bajita (para lo que se contesta rápido) o solo la barra con el título (para lo que ocupa todo el alto). */
  baja?: boolean | "barra";
  /** El botón de volver, encima de la pintura (en las ventanas que tienen algo por dentro). */
  atras?: { alTocar: () => void; testid?: string };
}) {
  return (
    <div className={`tpl-ventana ${ancha ? "max-w-5xl" : wide ? "max-w-2xl" : "max-w-md"}`} data-testid={testid}>
      {arte && onClose && (
        <button type="button" onClick={onClose} className="tpl-ventana-x" aria-label="Cerrar">
          <X className="h-5 w-5" />
        </button>
      )}
      {arte && atras && (
        <button type="button" onClick={atras.alTocar} className="tpl-ventana-x tpl-ventana-atras" aria-label="Volver" data-testid={atras.testid}>
          <ArrowLeft className="h-5 w-5" />
        </button>
      )}
      {!arte && title && (
        <div className="tpl-ventana-cabeza flex items-center justify-between gap-2 px-4 py-2.5">
          <div className="tpl-ventana-titulo min-w-0 font-serif text-lg font-bold">{title}</div>
          {onClose && (
            <button type="button" onClick={onClose} className="tpl-ventana-cerrar shrink-0 rounded-full p-1" aria-label="Cerrar">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      )}
      <div className="tpl-ventana-rollo overflow-y-auto">
        {arte && (
          <header className={`tpl-portada ${baja === "barra" ? "tpl-portada-barra" : baja ? "tpl-portada-baja" : ""} ${atras ? "tpl-portada-atras" : ""} ${onClose ? "" : "tpl-portada-entera"}`}>
            <img src={pintura(arte)} alt="" decoding="async" draggable={false} style={foco ? { objectPosition: foco } : undefined} />
            {sobre && <p className="tpl-portada-sobre">{sobre}</p>}
            <div className="tpl-portada-titulo">{title}</div>
          </header>
        )}
        {children}
      </div>
    </div>
  );
}

/**
 * Las pestañas de una ventana: cada una con su dibujo y su nombre, en una fila que se corre con el dedo y que se queda
 * arriba al bajar. `aviso` pone un punto (o un número) en la que tiene algo que hacer.
 */
export function Pestanas<T extends string>({
  valor, opciones, alCambiar, nombre, prefijo, suelta, testid,
}: {
  valor: T;
  opciones: { id: T; nombre: string; e?: string; aviso?: number | boolean }[];
  alCambiar: (id: T) => void;
  nombre: string;
  prefijo?: string;
  /** En medio de la ventana: no se queda pegada arriba ni devuelve la ventana al principio. */
  suelta?: boolean;
  testid?: string;
}) {
  const fila = useRef<HTMLDivElement>(null);
  // la elegida siempre a la vista (sin mover la ventana)
  useEffect(() => {
    const f = fila.current;
    const b = f?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (f && b) f.scrollTo({ left: b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  }, [valor]);
  return (
    <div ref={fila} className={`tpl-pestanas ${suelta ? "tpl-pestanas-suelta" : ""}`} role="tablist" aria-label={nombre} data-testid={testid}>
      {opciones.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={valor === o.id}
          onClick={(ev) => {
            alCambiar(o.id);
            if (suelta) return;
            const rollo = ev.currentTarget.closest<HTMLElement>(".tpl-ventana-rollo");
            const portada = rollo?.querySelector<HTMLElement>(".tpl-portada");
            // si ya se había bajado, se vuelve al principio de esta parte con la portada recogida
            const tope = portada ? portada.offsetHeight - 60 : 0;
            if (rollo && rollo.scrollTop > tope) rollo.scrollTo({ top: tope });
          }}
          data-testid={prefijo ? `${prefijo}-${o.id}` : undefined}
        >
          {o.e && <Ico e={o.e} className="tpl-pestana-ico" />}
          <span>{o.nombre}</span>
          {!!o.aviso && <i>{typeof o.aviso === "number" ? o.aviso : ""}</i>}
        </button>
      ))}
    </div>
  );
}

export function VerseBox({ text, refName }: { text: string; refName: string }) {
  return (
    <blockquote className="tpl-verso">
      «{text}»
      <footer>{refName} (RVR1960)</footer>
    </blockquote>
  );
}
