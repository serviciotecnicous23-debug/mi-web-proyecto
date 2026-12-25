// Bloquear a una persona: la pregunta antes de hacerlo, el botón y la lista de las bloqueadas (en el perfil).
import { Ban } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useConfirmar } from "@/components/confirmar";
import { useBloqueos, useCambiarBloqueo, type Persona } from "@/hooks/use-bloqueos";

/** `preguntar` abre la ventana; `ventana` se pone una vez donde está el botón. */
export function usePreguntarBloqueo() {
  const { pedir, ventana } = useConfirmar();
  const cambiar = useCambiarBloqueo();
  const preguntar = (persona: Persona) =>
    pedir({
      titulo: `¿Bloquear a ${persona.nombre}?`,
      detalle: "No podrá escribirte ni pedirte amistad, y ninguno verá lo que publica el otro. No se le avisa. Puedes quitar el bloqueo en tu perfil, en «Amigos».",
      boton: "Bloquear",
      accion: () => cambiar.mutate({ persona, bloquear: true }),
    });
  return { preguntar, ventana, quitar: (persona: Persona) => cambiar.mutate({ persona, bloquear: false }), ocupado: cambiar.isPending };
}

export function BotonBloquear({ persona, className = "" }: { persona: Persona; className?: string }) {
  const { preguntar, ventana, ocupado } = usePreguntarBloqueo();
  return (
    <>
      <button
        type="button"
        className={`inline-flex items-center gap-1 text-muted-foreground hover:text-destructive ${className}`}
        onClick={() => preguntar(persona)}
        disabled={ocupado}
        data-testid={`button-bloquear-${persona.id}`}
      >
        <Ban className="h-3 w-3" aria-hidden="true" />
        Bloquear
      </button>
      {ventana}
    </>
  );
}

/** En el perfil, «Amigos»: a quién bloqueé, para poder quitarlo. Sin nadie bloqueado no sale. */
export function PersonasBloqueadas() {
  const bloqueadas = useBloqueos(true);
  const { quitar, ocupado } = usePreguntarBloqueo();
  if (!bloqueadas.length) return null;
  return (
    <Card data-testid="card-bloqueadas">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Ban className="h-5 w-5" aria-hidden="true" /> Personas que bloqueaste
        </CardTitle>
        <CardDescription>No pueden escribirte ni pedirte amistad, y no ven lo que publicas.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {bloqueadas.map((p) => (
            <li key={p.id} className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
              <Avatar className="h-10 w-10">
                {p.foto && <AvatarImage src={p.foto} alt="" />}
                <AvatarFallback className="bg-primary/10 text-sm text-primary">{p.nombre.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 truncate text-sm font-medium" translate="no">{p.nombre}</span>
              <Button size="sm" variant="outline" className="min-h-10" disabled={ocupado} onClick={() => quitar(p)} data-testid={`button-desbloquear-${p.id}`}>
                Desbloquear
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
