// El borrador de lo que se escribe en un examen o en el escrito breve (25-dic-2026): queda en este aparato mientras
// escribe, para que una llamada, un cambio de aplicación o una recarga no lo borre. Se quita al entregar. Va con el
// número de la cuenta: en un teléfono prestado, nadie ve el de otra persona.
import { useCallback, useState } from "react";
import { useAuth } from "@/hooks/use-auth";

type Guardado = { texto: string; pegado: boolean; /** Después de este momento ya no sirve (el reloj del examen); 0: siempre. */ hasta: number };

const PREFIJO = "academia:borrador:";

function leer(clave: string): Guardado | null {
  try {
    const g = JSON.parse(localStorage.getItem(clave) ?? "null") as Guardado | null;
    if (!g || typeof g.texto !== "string") return null;
    if (g.hasta && g.hasta < Date.now()) {
      localStorage.removeItem(clave);
      return null;
    }
    return g;
  } catch {
    return null; // (sin almacenamiento: se escribe igual, sin borrador)
  }
}

/** `que`: de qué es el borrador (el examen y su pregunta). Con `segundos`, sirve hasta que se acaba el reloj. */
export function useBorrador(que: string, segundos = 0) {
  const { user } = useAuth();
  const clave = `${PREFIJO}${user?.id ?? "0"}:${que}`;
  const [hasta] = useState(() => (segundos ? Date.now() + segundos * 1000 : 0));
  const [inicial] = useState(() => leer(clave));
  const [texto, ponerTexto] = useState(inicial?.texto ?? "");
  const [pegado, ponerPegado] = useState(inicial?.pegado ?? false);
  const guardar = useCallback(
    (t: string, p: boolean) => {
      ponerTexto(t);
      ponerPegado(p);
      try {
        if (t.trim()) localStorage.setItem(clave, JSON.stringify({ texto: t, pegado: p, hasta } satisfies Guardado));
        else localStorage.removeItem(clave);
      } catch {
        /* sin almacenamiento */
      }
    },
    [clave, hasta],
  );
  const borrar = useCallback(() => {
    try {
      localStorage.removeItem(clave);
    } catch {
      /* sin almacenamiento */
    }
  }, [clave]);
  return { texto, pegado, guardar, borrar, recuperado: !!inicial?.texto };
}
