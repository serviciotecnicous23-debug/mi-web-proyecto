// Poner la web en la pantalla del teléfono, sin tienda. El navegador lo ofrece una sola vez, al abrir la web, casi siempre en
// otra página que la del botón: por eso se guarda aquí desde el principio (este archivo va con la primera carga).
import { useCallback, useSyncExternalStore } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

function isStandaloneDisplay() {
  if (typeof window === "undefined") return false;
  const navigatorWithStandalone = window.navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches || Boolean(navigatorWithStandalone.standalone);
}

let ofrecimiento: BeforeInstallPromptEvent | null = null;
let instalada = isStandaloneDisplay();
const oyentes = new Set<() => void>();
function poner(o: BeforeInstallPromptEvent | null, yaEsta = instalada) {
  ofrecimiento = o;
  instalada = yaEsta;
  oyentes.forEach((f) => f());
}
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    poner(e as BeforeInstallPromptEvent);
  });
  window.addEventListener("appinstalled", () => poner(null, true));
}
const escuchar = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

export function usePwaInstall() {
  const evento = useSyncExternalStore(escuchar, () => ofrecimiento);
  const isInstalled = useSyncExternalStore(escuchar, () => instalada);
  /** «manual»: este navegador no lo hace solo; hay que explicarle a la persona los toques. */
  const install = useCallback(async (): Promise<"accepted" | "dismissed" | "manual"> => {
    if (!evento) return "manual";
    await evento.prompt();
    const { outcome } = await evento.userChoice;
    poner(null, outcome === "accepted" || instalada);
    return outcome;
  }, [evento]);
  return { canInstall: Boolean(evento), isInstalled, install };
}
