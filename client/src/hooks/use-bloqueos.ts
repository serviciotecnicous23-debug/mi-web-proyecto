// Las personas que bloqueé (server/bloqueos.ts): es la misma lista en los mensajes, la comunidad, el muro de oración, el
// club, los grupos, las iglesias, las regiones y Jerusalén en línea.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export type Persona = { id: number; nombre: string };
type Bloqueada = Persona & { foto: string | null };

const CLAVE = ["/api/bloqueos"] as const;

export function useBloqueos(activo: boolean) {
  const { data } = useQuery<Bloqueada[] | null>({ queryKey: CLAVE, enabled: activo });
  return data ?? [];
}

/** La misma lista, con si todavía carga o falló: para decir que no bloqueaste a nadie solo cuando es verdad. */
export function useListaDeBloqueos(activo: boolean) {
  return useQuery<Bloqueada[] | null>({ queryKey: CLAVE, enabled: activo });
}

async function pedir(url: string, init: RequestInit) {
  const res = await fetch(url, { credentials: "include", ...init });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.message || "Revisa tu conexión e inténtalo otra vez.");
}

/** Bloquear y desbloquear. Después se vuelve a pedir lo que está a la vista: lo de esa persona aparece o desaparece al momento. */
export function useCambiarBloqueo() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: ({ persona, bloquear }: { persona: Persona; bloquear: boolean }) =>
      bloquear
        ? pedir("/api/bloqueos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: persona.id }) })
        : pedir(`/api/bloqueos/${persona.id}`, { method: "DELETE" }),
    onSuccess: (_d, { persona, bloquear }) => {
      if (bloquear) toast({ title: `Bloqueaste a ${persona.nombre}`, description: "Puedes quitar el bloqueo en tu perfil, en «Cuenta y seguridad»." });
      else toast({ title: `Ya no tienes bloqueada a ${persona.nombre}`, description: "Pueden volver a escribirse y a ver lo que publican." });
      void qc.invalidateQueries();
    },
    onError: (e: Error) => toast({ title: "No se pudo guardar", description: e.message, variant: "destructive" }),
  });
}
