// «Seguir donde ibas» en la lección (9-dic-2026, Luis: «Cuando vuelves atrás no precisamente retomas donde estabas»).
// Cada lección recuerda en este aparato hasta dónde se leyó. Al abrirla otra vez (no al volver a ella, que ya queda
// donde estaba: lib/navegacion.ts), un botón arriba lleva a ese lugar.
import { useEffect, useState } from "react";
import { ArrowDown } from "lucide-react";
import { llegoVolviendo } from "@/lib/navegacion";

const clave = (id: string) => `aaf-leccion-lugar:${id}`;
/** Pasado este tiempo, el lugar ya no se ofrece (se empieza de nuevo). */
const DIAS = 45;

const suave = (): ScrollBehavior =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? ("instant" as ScrollBehavior) : "smooth";

export function SeguirDondeIbas({ leccionId, listo }: { leccionId: string; /** La lección ya se ve entera. */ listo: boolean }) {
  const [destino, setDestino] = useState<number | null>(null);

  // al abrirla: ¿quedó un lugar para seguir? (lejos del principio y del final)
  useEffect(() => {
    setDestino(null);
    if (!listo || llegoVolviendo()) return;
    try {
      const g = JSON.parse(localStorage.getItem(clave(leccionId)) || "null");
      if (!g || typeof g.y !== "number" || Date.now() - Number(g.t) > DIAS * 86_400_000) return;
      const h = document.documentElement.scrollHeight;
      const y = g.h > 0 && Math.abs(h - g.h) / g.h > 0.1 ? Math.round((g.y / g.h) * h) : g.y;
      if (y > window.innerHeight * 1.2 && y < h - window.innerHeight * 1.5) setDestino(y);
    } catch {
      // sin almacenamiento: no hay lugar guardado
    }
  }, [leccionId, listo]);

  // guarda hasta dónde se lee (después de leer el lugar de antes)
  useEffect(() => {
    if (!listo) return;
    let t = 0;
    // el primer momento no cuenta: la página recién se acomoda (sube al principio)
    const desde = Date.now();
    const guardar = () => {
      if (Date.now() - desde < 1200) return;
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        try {
          localStorage.setItem(clave(leccionId), JSON.stringify({ y: Math.round(window.scrollY), h: document.documentElement.scrollHeight, t: Date.now() }));
        } catch {
          // lleno o bloqueado: no se guarda
        }
      }, 700);
    };
    window.addEventListener("scroll", guardar, { passive: true });
    return () => {
      window.removeEventListener("scroll", guardar);
      window.clearTimeout(t);
    };
  }, [leccionId, listo]);

  if (destino == null) return null;
  // va arriba, debajo de «Volver» (se ve apenas se abre la lección y no tapa el botón del cuaderno)
  return (
    <button
      type="button"
      onClick={() => {
        window.scrollTo({ top: destino, behavior: suave() });
        setDestino(null);
      }}
      className="mt-3 flex w-fit items-center gap-2 h-11 px-5 rounded-full whitespace-nowrap text-white font-bold shadow-md shadow-orange-900/20 bg-gradient-to-r from-amber-500 to-orange-600 active:scale-[0.98] transition"
      data-testid="seguir-donde-ibas"
    >
      <ArrowDown className="w-5 h-5" aria-hidden="true" />
      Seguir donde ibas
    </button>
  );
}
