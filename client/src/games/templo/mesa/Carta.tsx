/**
 * Una carta de la lotería bíblica, como una carta impresa: el marco de color con un filo fino por dentro, el número en su
 * sello arriba, su pintura en el centro y el nombre abajo, sobre cartón con su brillo. Sirve para la tabla, para el
 * cantor y para la memoria.
 */
import { memo } from "react";
import { CARTAS_LOTERIA } from "@shared/mesa/loteria-cartas";
import { Figura, pintada } from "./pintado";

const MARCO: Record<string, string> = { personaje: "#b8432f", animal: "#3f8f4f", objeto: "#c99024", lugar: "#3b6fb6" };

export const CartaLoteria = memo(function CartaLoteria({ i, tam = "md", className = "" }: { i: number; tam?: "sm" | "md" | "lg"; className?: string }) {
  const c = CARTAS_LOTERIA[i];
  if (!c) return null;
  const marco = MARCO[c.tipo];
  const num = tam === "lg" ? "text-sm" : tam === "md" ? "text-[10px]" : "text-[8px]";
  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden rounded-[10%/7.5%] border-2 shadow-[0_2px_5px_rgba(0,0,0,0.3)] ${className}`}
      style={{ containerType: "inline-size", borderColor: marco, background: "linear-gradient(160deg, #fffaf0, #f7ecd4 60%, #efe0bf)" }}
    >
      {/* el filo fino por dentro del marco, como en las cartas impresas */}
      <span className="pointer-events-none absolute inset-[3.5%] rounded-[8%/6%] border" style={{ borderColor: `${marco}88` }} />
      <div className="relative flex items-center justify-between px-[7%] pt-[5%]">
        <span className={`flex aspect-square min-w-[1.6em] items-center justify-center rounded-full font-serif font-black leading-none text-white shadow-[inset_0_-1px_2px_rgba(0,0,0,0.3)] ${num}`} style={{ background: marco }}>
          {c.n}
        </span>
      </div>
      <div className="relative mx-[7%] mt-[2%] flex-1 overflow-hidden rounded-[8%] border shadow-[inset_0_1px_3px_rgba(0,0,0,0.18)]" style={{ borderColor: `${marco}66` }}>
        <Figura id={c.id} className="absolute inset-0 h-full w-full" />
      </div>
      {/* el nombre siempre entero: la letra se ajusta al ancho de la carta */}
      <div className="relative whitespace-nowrap pb-[6%] pt-[3%] text-center font-serif font-black uppercase leading-none tracking-tight text-[#3a2616]" style={{ fontSize: `${Math.min(14, 122 / c.nombre.length).toFixed(1)}cqw` }}>
        {c.nombre}
      </div>
      {/* el brillo del cartón */}
      <span className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.35), rgba(255,255,255,0) 38%)" }} />
    </div>
  );
});

/** El dorso de una carta (la memoria y la baraja del cantor): cuero granate con olivos y una lámpara de oro. */
export function DorsoCarta({ className = "" }: { className?: string }) {
  return <img src={pintada("tx-dorso")} alt="" draggable={false} width={360} height={480} className={`block h-full w-full rounded-[10%/7.5%] object-cover shadow-[0_3px_6px_rgba(0,0,0,0.45)] ${className}`} />;
}

/** El frijolito que marca una figura en la tabla. */
export function Frijol({ color = "#7a2e1c" }: { color?: string }) {
  return (
    <svg viewBox="0 0 40 30" className="mesa-frijol h-[46%] w-[58%] drop-shadow-[0_3px_2px_rgba(0,0,0,.35)]" aria-hidden="true">
      <path d="M6 16 Q4 4 18 4 Q30 3 35 11 Q38 22 26 26 Q16 29 10 25 Q6 22 6 16 Z" fill={color} stroke="#3a1a10" strokeWidth="1.4" />
      <path d="M12 10 Q18 7 25 9" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".55" />
      <path d="M17 20 Q22 18 27 20" stroke="#3a1a10" strokeWidth="1" fill="none" opacity=".5" />
    </svg>
  );
}
