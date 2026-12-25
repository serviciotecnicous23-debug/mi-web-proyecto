// Qué examen es, de qué y adónde se vuelve: lo arman las páginas con el mapa de la academia (así no cargan el catálogo).
import type { useExamen } from "@/components/academia/api";

export type DestinoExamen = {
  /** La ruta del examen en el servidor (baseExamen, baseIntegral, baseMini…). */
  base: string;
  tipo: "materia" | "integral" | "suficiencia" | "diagnostico" | "mini";
  /** El nombre del examen («Examen final») y, encima, de qué es («La salvación»). */
  titulo: string;
  de: string;
  volver: { href: string; texto: string };
  /** El nivel, para el color (null: el violeta de la academia). */
  nivel: number | null;
  /** Su materia (el integral y la diagnóstica no tienen). */
  materia?: { id: string; titulo: string; especialidad?: string | null };
  /** Una línea más en «Cómo es» (por ejemplo, de dónde salen las preguntas). */
  detalle?: string;
};

export type ConsultaExamen = NonNullable<ReturnType<typeof useExamen>["data"]>;
