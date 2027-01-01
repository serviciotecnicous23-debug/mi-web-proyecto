/** El récord que alguien dejó en la versión de antes de un juego que se rehízo. Iba en otra escala: no se suma, pero se sigue viendo. */
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { tf } from "@/idioma/contexto";
import { num } from "./piezas";

/** Busca el del teléfono y el de su cuenta (la tabla vieja sigue en el servidor), y enseña el mejor. */
export function RecordDeAntes({ juego }: { juego: string }) {
  const { user } = useAuth();
  const [n, setN] = useState(() => {
    try {
      return Number(localStorage.getItem(`juego-mejor:${juego}`)) || 0;
    } catch {
      return 0;
    }
  });
  useEffect(() => {
    if (!user) return;
    let viva = true;
    fetch(`/api/juegos/${juego}/ranking`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { mine?: { best: number } | null } | null) => viva && d?.mine && setN((x) => Math.max(x, d.mine!.best)))
      .catch(() => null);
    return () => {
      viva = false;
    };
  }, [juego, user]);
  return n > 0 ? <p className="ac-antes" data-testid="accion-antes">{tf("Tu récord en el juego de antes: {0}", num(n))}</p> : null;
}
