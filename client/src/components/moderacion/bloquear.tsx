// Bloquear a una persona: la pregunta antes de hacerlo, el botón y la lista de las bloqueadas (en el perfil).
import { Ban, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useConfirmar } from "@/components/confirmar";
import { useBloqueos, useCambiarBloqueo, useListaDeBloqueos, type Persona } from "@/hooks/use-bloqueos";
import { iniciales } from "@/lib/iniciales";

/** `preguntar` abre la ventana; `ventana` se pone una vez donde está el botón. */
export function usePreguntarBloqueo() {
  const { pedir, ventana } = useConfirmar();
  const cambiar = useCambiarBloqueo();
  const preguntar = (persona: Persona) =>
    pedir({
      titulo: `¿Bloquear a ${persona.nombre}?`,
      detalle: "No podrá escribirte ni pedirte amistad, y ninguno verá lo que publica el otro. No se le avisa. Puedes quitar el bloqueo en tu perfil, en «Cuenta y seguridad».",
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

/**
 * A quién bloqueé, para poder quitarlo. En «Amigos» sale como tarjeta y, sin nadie bloqueado, no sale. Con `conVacio`
 * (el perfil, en «Cuenta y seguridad») sale siempre, con las piezas del perfil (perfil.css, que carga el perfil) y esa
 * frase cuando no hay nadie.
 */
export function PersonasBloqueadas({ conVacio }: { conVacio?: string } = {}) {
  if (conVacio) return <BloqueadasDelPerfil vacio={conVacio} />;
  return <BloqueadasEnAmigos />;
}

function BloqueadasEnAmigos() {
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

function BloqueadasDelPerfil({ vacio }: { vacio: string }) {
  const lista = useListaDeBloqueos(true);
  const { quitar, ocupado } = usePreguntarBloqueo();
  const bloqueadas = lista.data ?? [];
  return (
    <section className="ps-tarjeta pf-bloque" aria-labelledby="pf-bloqueadas" data-testid="card-bloqueadas">
      <h3 id="pf-bloqueadas" className="pf-h3"><i aria-hidden="true"><Ban /></i>Personas que bloqueaste</h3>
      <p className="pf-letra">No pueden escribirte ni pedirte amistad, y no ven lo que publicas.</p>
      {/* isPending y no isLoading: sin internet la consulta queda en pausa, con isLoading en false, y diría que no bloqueaste
          a nadie sin saberlo (aquí la consulta está siempre encendida) */}
      {lista.isPending ? (
        <p className="pf-cargando" role="status"><Loader2 className="animate-spin" aria-hidden="true" />Cargando…</p>
      ) : lista.isError ? (
        <p className="pf-cargando" data-testid="bloqueadas-error">No se pudo cargar.</p>
      ) : bloqueadas.length === 0 ? (
        <p className="pf-cargando" data-testid="bloqueadas-vacio">{vacio}</p>
      ) : (
        <ul className="grid gap-2">
          {bloqueadas.map((p) => (
            <li key={p.id} className="pf-bloqueada">
              <Avatar className="h-11 w-11">
                {p.foto && <AvatarImage src={p.foto} alt="" />}
                <AvatarFallback className="bg-[var(--ac-pri-suave)] text-sm font-bold text-[var(--ac-pri-texto)]">{iniciales(p.nombre)}</AvatarFallback>
              </Avatar>
              <span className="pf-bloqueada-nombre" translate="no">{p.nombre}</span>
              <button type="button" className="ps-suave" disabled={ocupado} onClick={() => quitar(p)} data-testid={`button-desbloquear-${p.id}`}>Desbloquear</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
