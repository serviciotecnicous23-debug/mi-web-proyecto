// Cuenta que alguien abrió una página (shared/visitas.ts): al servidor solo llega qué parte de la web fue y si es la primera
// vez de hoy. La marca del día queda en este navegador, sin ningún identificador. Espera un momento para no estorbar a la
// página que se abre y para no contar las que solo se cruzan de paso.
//
// De quien entró con su cuenta avisa también, cada minuto y al esconder la página, cuánto tiempo la tuvo a la vista y en uso
// (shared/ratos.ts). Lo ve solo la Administración, y la página de privacidad lo dice.
import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { antesDeSalir } from "@/lib/antes-de-salir";
import { Cronometro, PASO_MS, QUIZAS_MS, SONANDO_MS, type Mundo } from "@/lib/cronometro";
import { CADA_CUANTO_MS, type ParteRato } from "@shared/ratos";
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

/** Un video de YouTube avisa por dónde va; si el segundo cambió, está corriendo. */
let video = { segundo: "", visto: -Infinity };
const mirarVideo = (e: MessageEvent) => {
  if (typeof e.data !== "string" || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
  const segundo = /"currentTime":([\d.]+)/.exec(e.data)?.[1];
  if (segundo && segundo !== video.segundo) video = { segundo, visto: Date.now() };
};

/**
 * Con la persona quieta, ¿hay algo corriendo? Un video o un audio de la página, la voz del aparato leyendo la Biblia y una sala
 * de video abierta se saben seguro. Lo que va en un marco de otro sitio (la radio, un video de otra red, un documento) no dice
 * si está en pausa: se cuenta por menos tiempo.
 */
const sigue: Mundo["sigue"] = (parte) => {
  const suena = [...document.querySelectorAll<HTMLMediaElement>("audio,video")].some((m) => !m.paused && !m.ended && !m.muted);
  const enSala = !!document.querySelector("[data-sala-abierta]");
  if (suena || enSala || window.speechSynthesis?.speaking || Date.now() - video.visto < 1.5 * PASO_MS) return { parte, tope: SONANDO_MS };
  if (parte === "en-vivo" || document.activeElement instanceof HTMLIFrameElement || document.querySelector(".media-dock iframe")) return { parte, tope: QUIZAS_MS };
  return document.querySelector(".radio-dock iframe") ? { parte: "radio", tope: QUIZAS_MS } : null;
};

/** El iPad se presenta como una Mac: lo delata la pantalla táctil. */
const tableta = () => (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) || undefined;

const GESTOS = ["pointerdown", "pointermove", "touchmove", "keydown", "wheel"] as const;

function useTiempoEnLaWeb(parte: ParteRato | null) {
  const cuenta: number | undefined = useAuth().user?.id;
  const cronometro = useRef<Cronometro | null>(null);
  const laParte = useRef(parte);
  useEffect(() => {
    laParte.current = parte;
    cronometro.current?.ir(parte);
  }, [parte]);
  useEffect(() => {
    if (!cuenta || navigator.webdriver) return;
    const c = new Cronometro({ ahora: Date.now, sigue }, document.visibilityState !== "hidden");
    const pagina = Math.random().toString(36).slice(2, 14).padEnd(4, "0");
    cronometro.current = c;
    c.ir(laParte.current);
    const avisar = async () => {
      const lotes = c.sacar();
      if (!lotes.length) return;
      await fetch("/api/visita/rato", { method: "POST", credentials: "include", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cuenta, pagina, lotes, tableta: tableta() }) }).then(
        (r) => {
          if (r.status !== 429 && r.status < 500) c.llego(lotes.at(-1)!.n);
        },
        () => undefined, // sin señal: va con el siguiente
      );
    };
    // (también al volver: lo que se quedó sin mandar tiene que llegar antes de que empiece otra visita)
    const alVerse = () => {
      c.ver(document.visibilityState !== "hidden");
      void avisar();
    };
    let ultimo = 0;
    let punto = "";
    const alTocar = (e: Event) => {
      // el navegador repite «se movió» cuando algo cambia debajo del cursor quieto
      const donde = e instanceof MouseEvent ? `${e.screenX},${e.screenY}` : "";
      if (e.type === "pointermove" && donde === punto) return;
      punto = donde;
      if (Math.abs(Date.now() - ultimo) < 1000) return;
      ultimo = Date.now();
      c.tocar();
    };
    const pasos = window.setInterval(() => c.contar(), PASO_MS);
    const avisos = window.setInterval(avisar, CADA_CUANTO_MS);
    for (const g of GESTOS) window.addEventListener(g, alTocar, { passive: true, capture: true });
    window.addEventListener("message", mirarVideo);
    window.addEventListener("pagehide", avisar);
    window.addEventListener("online", avisar);
    document.addEventListener("visibilitychange", alVerse);
    const alSalir = antesDeSalir(avisar);
    return () => {
      window.clearInterval(pasos);
      window.clearInterval(avisos);
      for (const g of GESTOS) window.removeEventListener(g, alTocar, { capture: true });
      window.removeEventListener("message", mirarVideo);
      window.removeEventListener("pagehide", avisar);
      window.removeEventListener("online", avisar);
      document.removeEventListener("visibilitychange", alVerse);
      alSalir();
      void avisar();
      cronometro.current = null;
    };
  }, [cuenta]);
}

export function ContarVisita() {
  const [ruta] = useLocation();
  const parte = avisoDe(ruta);
  useTiempoEnLaWeb(parte);
  useEffect(() => {
    if (!parte || navigator.webdriver) return;
    const avisar = window.setTimeout(() => {
      if (document.visibilityState === "hidden") return;
      void fetch("/api/visita", {
        method: "POST",
        credentials: "include",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ parte, ...(parte === EN_UN_PANEL ? {} : primeraVez(parte)), tableta: tableta() }),
      }).catch(() => undefined);
    }, ESPERA_MS);
    return () => window.clearTimeout(avisar);
  }, [ruta, parte]);
  return null;
}
