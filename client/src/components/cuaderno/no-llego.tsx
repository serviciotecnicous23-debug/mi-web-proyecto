// Lo que se ve cuando el cuaderno no llegó del servidor: nunca «no tienes notas» ni una nota en blanco sin saberlo.
import { Button } from "@/components/ui/button";

export function NoLlego({ q }: { q: { error: Error | null; refetch: () => unknown } }) {
  return (
    <div className="notas-papel rounded-2xl border p-6 text-center text-sm" role="alert" data-testid="cuaderno-no-llego">
      <p>{q.error?.message || "Revisa tu conexión e inténtalo otra vez."}</p>
      <Button variant="outline" className="mt-4" onClick={() => void q.refetch()}>Intentar otra vez</Button>
    </div>
  );
}
