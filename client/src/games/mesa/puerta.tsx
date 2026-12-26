/**
 * Lo que falta para jugar con otros: la cuenta, que la aprueben o el personaje. El personaje se crea aquí mismo, con solo
 * escribir un nombre (es el mismo de Jerusalén en línea), y se sigue a la sala sin pasar por el juego 3D.
 */
import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { crearPersonaje } from "@/games/templo/online";
import { loginUrl } from "@/lib/login-redirect";
import type { Puerta } from "./conexion";

const TITULO: Partial<Record<Puerta, string>> = { entrar: "Entra con tu cuenta", revision: "Tu cuenta está en revisión", personaje: "¿Con qué nombre te verán?", error: "No hay conexión" };

export function PuertaCerrada({ puerta, entrar, revision, seguir }: { puerta: Puerta; entrar: string; revision: string; seguir: () => void }) {
  const { user } = useAuth();
  const [ruta] = useLocation();
  const [nombre, setNombre] = useState(() => (user?.displayName ?? "").trim().split(/\s+/)[0]?.slice(0, 18) ?? "");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  async function crear(ev: FormEvent) {
    ev.preventDefault();
    setOcupado(true);
    setError(null);
    const r = await crearPersonaje(nombre);
    setOcupado(false);
    // (409: ya lo tenía, por ejemplo si lo creó en otra pantalla)
    if (r.ok || r.status === 409) seguir();
    else setError(r.data?.message ?? "No se pudo crear tu personaje. Intenta de nuevo.");
  }
  return (
    <form className="jm-puerta" onSubmit={(ev) => void crear(ev)} data-testid={`puerta-${puerta}`}>
      <h2>{TITULO[puerta]}</h2>
      {puerta === "personaje" ? (
        <>
          <p>Será tu personaje en todos los juegos con otros, también en Jerusalén en línea.</p>
          <input value={nombre} maxLength={24} autoComplete="off" aria-label="Nombre de tu personaje" onChange={(ev) => setNombre(ev.target.value)} data-testid="puerta-nombre" />
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="jg-jugar jm-ya" disabled={ocupado || nombre.trim().length < 2} data-testid="puerta-crear">Listo, a jugar</button>
        </>
      ) : (
        <>
          <p>{puerta === "entrar" ? entrar : puerta === "revision" ? revision : "Intenta de nuevo en un momento."}</p>
          {puerta === "entrar" && <Link className="jg-jugar jm-ya" href={loginUrl(ruta)}>Entrar</Link>}
          {puerta === "error" && <button type="button" className="jg-jugar jm-ya" onClick={seguir}>Intentar de nuevo</button>}
        </>
      )}
    </form>
  );
}
