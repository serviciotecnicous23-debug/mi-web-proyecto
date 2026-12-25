// Cuenta que alguien abrió una página (shared/visitas.ts): al servidor solo llega qué parte de la web fue y si es la primera
// vez de hoy. La marca del día queda en este navegador, sin ningún identificador. Espera un momento para no estorbar a la
// página que se abre y para no contar las que solo se cruzan de paso.
import { useEffect } from "react";
import { useLocation } from "wouter";
import { EN_UN_PANEL, avisoDe, contarVisita, diaDeLaSede, leerMarca, type ParteWeb } from "@shared/visitas";

const LLAVE = "avivando:visita";
const ESPERA_MS = 1800;

/** Si es la primera visita del día y la primera a esta parte; deja la marca puesta. */
function primeraVez(parte: ParteWeb) {
  let guardada: string | null = null;
  try {
    guardada = localStorage.getItem(LLAVE);
  } catch {
    // sin almacenamiento (modo privado): cada página cuenta como una visita suelta
  }
  const { marca, nueva, nuevaParte } = contarVisita(leerMarca(guardada), diaDeLaSede(), parte);
  try {
    localStorage.setItem(LLAVE, JSON.stringify(marca));
  } catch {
    // igual que arriba
  }
  return { nueva, nuevaParte };
}

export function ContarVisita() {
  const [ruta] = useLocation();
  const parte = avisoDe(ruta);
  useEffect(() => {
    if (!parte || navigator.webdriver) return;
    const avisar = window.setTimeout(() => {
      if (document.visibilityState === "hidden") return;
      void fetch("/api/visita", {
        method: "POST",
        credentials: "include",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parte === EN_UN_PANEL ? { parte } : { parte, ...primeraVez(parte) }),
      }).catch(() => undefined);
    }, ESPERA_MS);
    return () => window.clearTimeout(avisar);
  }, [ruta, parte]);
  return null;
}
