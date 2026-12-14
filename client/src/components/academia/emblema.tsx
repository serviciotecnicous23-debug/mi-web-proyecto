// El emblema de la academia (13-dic-2026, docs/academia-rediseno.md): una llama que sale de un libro abierto, la
// Palabra que aviva el fuego. Sin nada que parezca una cruz (CLAUDE.md): el lomo del libro no se cruza con ninguna
// línea y las páginas bajan hacia él en curva. Los colores van en el propio dibujo para que se vea igual en claro y oscuro.
import { useId } from "react";

export function EmblemaAcademia({ className = "w-8 h-8", titulo }: { className?: string; titulo?: string }) {
  const id = useId().replace(/:/g, "");
  const fuego = `emblema-fuego-${id}`;
  const pagina = `emblema-pagina-${id}`;
  return (
    <svg viewBox="0 0 64 64" className={className} role={titulo ? "img" : undefined} aria-hidden={titulo ? undefined : true} aria-label={titulo}>
      <defs>
        <linearGradient id={fuego} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ea580c" />
          <stop offset="0.55" stopColor="#f97316" />
          <stop offset="1" stopColor="#fbbf24" />
        </linearGradient>
        <linearGradient id={pagina} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff7ed" />
          <stop offset="1" stopColor="#fed7aa" />
        </linearGradient>
      </defs>
      {/* la llama, con una lengua a la izquierda, y su corazón claro */}
      <path
        d="M32 5c5 9 13 15 12.4 25.2C43.9 36.7 38.6 41 32 41s-11.9-4.3-12.4-10.8c-.4-6.4 3.5-10.6 6.6-15.6.6 4.6 2.3 7.4 4.9 8.6-1.3-6.3-.4-12.2.9-17.6z"
        fill={`url(#${fuego})`}
      />
      <path d="M32 24.5c2.8 3.6 5.6 6.5 5.2 10.1-.3 2.9-2.4 4.6-5.2 4.6s-4.9-1.7-5.2-4.6c-.4-3.6 2.4-6.5 5.2-10.1z" fill="#fde68a" />
      {/* el libro abierto: dos páginas que bajan en curva hacia el lomo */}
      <path d="M5 41.5c9.5-3.2 19-2.6 27 3.2V58c-8-5.6-17.5-6.2-27-3z" fill={`url(#${pagina})`} stroke="#c2410c" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M59 41.5c-9.5-3.2-19-2.6-27 3.2V58c8-5.6 17.5-6.2 27-3z" fill={`url(#${pagina})`} stroke="#c2410c" strokeWidth="1.6" strokeLinejoin="round" />
      {/* renglones cortos en cada página (no llegan al lomo) */}
      <path d="M10 46.2c5.2-1.3 10.4-1 15 .9M10 50.4c5.2-1.3 10.4-1 15 .9M54 46.2c-5.2-1.3-10.4-1-15 .9M54 50.4c-5.2-1.3-10.4-1-15 .9" fill="none" stroke="#fb923c" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
