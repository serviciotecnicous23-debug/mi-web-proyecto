// Lo que se ve cuando el cuaderno no llegó del servidor: nunca «no tienes notas» ni una nota en blanco sin saberlo. Y cuando no se
// pudo hacer algo (fijar, eliminar, cambiar un color): se dice, para que no parezca que el botón no hace nada.
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { NotaEnCurso } from "./guardado";

/** Hace algo con una nota o un resaltado y, si no se pudo, lo dice. */
export function useIntentar() {
  const { toast } = useToast();
  return (hacer: () => Promise<unknown>) => hacer().catch((e: Error) => void toast({ title: "No se pudo", description: e.message, variant: "destructive" }));
}

/** Lo que se dice de algo que se pasó a una nota y todavía no llegó a la cuenta. */
export function quedoAqui(n: NotaEnCurso) {
  const { anotada, porque } = n.donde.foto();
  if (!anotada) return "Sin señal ni espacio: no cierres esta página";
  return porque ? `Quedó solo en este equipo. ${porque}` : "Quedó en este equipo: se guarda en tu cuenta al volver la conexión.";
}

export function NoLlego({ q }: { q: { error: Error | null; refetch: () => unknown } }) {
  return (
    <div className="notas-papel rounded-2xl border p-6 text-center text-sm" role="alert" data-testid="cuaderno-no-llego">
      <p>{q.error?.message || "Revisa tu conexión e inténtalo otra vez."}</p>
      <Button variant="outline" className="mt-4" onClick={() => void q.refetch()}>Intentar otra vez</Button>
    </div>
  );
}
