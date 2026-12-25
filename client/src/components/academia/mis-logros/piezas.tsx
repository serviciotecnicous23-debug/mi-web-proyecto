// Las piezas de «Mis logros»: la medalla con su avance alrededor, el rango con su color y dónde se gana cada cosa.
import { Gift } from "lucide-react";
import { MedallaLogro } from "@/components/academia/logros";
import { Aro } from "@/components/academia/salon/piezas";
import { RANGOS_LOGRO, especialLogro, familiaLogro, mostrarValor, siguienteDe, type RespuestaLogros } from "@shared/academia-logros";
import { premiosDeLogro, type Base } from "@shared/academia-personaje";
import "./logros.css";

/** La medalla rodeada por lo que lleva hacia el rango siguiente (`pct`, de 0 a 1). */
export function MedallaConAro({ id, rango, pct, tam, apagada = false }: { id: string; rango: number; pct: number; tam: number; apagada?: boolean }) {
  const grosor = Math.max(4, Math.round(tam / 17));
  return (
    <span className="lo-aro">
      <Aro pct={100 * pct} tam={tam} grosor={grosor} color="#f08a1d">
        {/* (dentro de un span: los estilos del aro son para su propio dibujo) */}
        <span className="flex"><MedallaLogro id={id} rango={rango} tam={tam - 2 * grosor - 6} apagada={apagada} /></span>
      </Aro>
    </span>
  );
}

export function Pildora({ rango }: { rango: number }) {
  return <span className="lo-pildora" data-rango={rango}>{rango > 0 ? RANGOS_LOGRO[rango - 1] : "Por empezar"}</span>;
}

/** Lo que gana su personaje con un logro (lo primero; el resto sale en la ventana). */
export function PremioDe({ id, rango, base }: { id: string; rango: number; base?: Base }) {
  const p = premiosDeLogro(id, rango, base)[0];
  if (!p) return null;
  return (
    <span className="lo-premio">
      <Gift aria-hidden />
      <span>{p.coleccion ? `Para tu colección: ${p.nombre}` : `Para tu personaje: ${p.nombre}`}</span>
    </span>
  );
}

/** Por dónde va un logro: su rango, lo que lleva y la meta que sigue (`de`), con su parte (0 a 1). */
export function avanceDe(r: Pick<RespuestaLogros, "familias" | "especiales">, id: string): { rango: number; lleva: number | null; de: number | null; pct: number; at: string | null } {
  if (id.startsWith("esp:")) {
    const e = r.especiales.find((x) => x.id === id.slice(4));
    const de = e?.de ?? null;
    return { rango: e?.at ? 1 : 0, lleva: de ? e?.lleva ?? 0 : null, de, pct: e?.at ? 1 : de ? Math.min(1, (e?.lleva ?? 0) / de) : 0, at: e?.at ?? null };
  }
  const f = familiaLogro(id);
  const e = r.familias.find((x) => x.id === id);
  if (!f || !e) return { rango: 0, lleva: null, de: null, pct: 0, at: null };
  const s = siguienteDe(f, e.rango, e.valor);
  return { rango: e.rango, lleva: mostrarValor(f, e.valor), de: s ? mostrarValor(f, s.meta) : null, pct: s ? s.pct : 1, at: null };
}

export const nombreDe = (id: string): string => (id.startsWith("esp:") ? especialLogro(id.slice(4))?.nombre : familiaLogro(id)?.nombre) ?? "";

const SALON = { href: "/academia/salon", texto: "Ir a mi materia" };
const PRACTICAR = { href: "/academia/practicar", texto: "Ir a practicar" };
const NOTAS = { href: "/academia/expediente", texto: "Ver mis notas" };
const TUTOR = { href: "/academia/tutor", texto: "Repasar con mi tutor" };
const DONDE: Record<string, { href: string; texto: string } | null> = {
  constancia: SALON, tiempo: SALON, lector: SALON, materias: SALON, niveles: SALON, "esp:carrera": SALON,
  excelencia: NOTAS, "esp:llamas": TUTOR,
  // (estos dos llegan solos: no hay adónde ir a buscarlos)
  "esp:volviste": null, "esp:gracia": null,
};

/** La página donde se gana, o null si llega solo. */
export const dondeSeGana = (id: string) => (id in DONDE ? DONDE[id] : PRACTICAR);
