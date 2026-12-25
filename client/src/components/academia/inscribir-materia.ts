// Inscribirse en una materia con un solo toque, desde donde se esté (22-dic-2026, pedido de Luis: «cómo inscribirse
// fácilmente para que no esté saltando entre botones»): el salón, la lista de materias y el final de la inscripción.
// Lo decide el servidor (que la materia esté abierta y el nivel anterior, completo).
import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { inscribirmeEnMateria, pedirMateria } from "@/components/academia/api";

export function useInscribirme() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [, navegar] = useLocation();
  const [ocupada, setOcupada] = useState<string | null>(null);

  /**
   * `empezar`: al inscribirse abre la primera lección; si no, se queda en la página y el botón pasa a «Empezar».
   * `aviso`: lo que se le dice al quedarse, si en esa página toca otra cosa.
   */
  const inscribir = async (m: { id: string; titulo: string }, empezar: boolean, aviso = "Toca «Empezar» para abrir su primera lección.") => {
    if (ocupada) return;
    setOcupada(m.id);
    try {
      await inscribirmeEnMateria(m.id);
      // (la lección se busca antes de salir; si esto falla, la inscripción ya quedó y se abre la materia)
      const leccion = empezar ? await pedirMateria(m.id).then((d) => d.materia.lecciones.find((l) => !l.completada)?.id, () => undefined) : undefined;
      const listo = qc.invalidateQueries({ queryKey: ["academia"] });
      toast({
        title: `Te inscribiste en «${m.titulo}»`,
        description: empezar ? "Esta es tu primera lección. Al final, responde su repaso." : aviso,
      });
      if (empezar) navegar(leccion ? `/academia/leccion/${leccion}` : `/academia/materia/${m.id}`);
      else await listo;
    } catch (e: any) {
      toast({ title: "No se pudo inscribir", description: e.message, variant: "destructive" });
    } finally {
      setOcupada(null);
    }
  };
  return { inscribir, ocupada };
}
