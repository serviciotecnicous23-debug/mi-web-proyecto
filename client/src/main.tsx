// Primero que todo: que el traductor del navegador no pueda tumbar la página (ver idioma/proteccion.ts).
import "./idioma/proteccion";
// volver atrás sin perder el lugar: envuelve el historial antes de la primera navegación
import "./lib/navegacion";
// de dónde llegó la persona (un anuncio, una red social), antes de que nada cambie la dirección
import { anotarLlegada } from "./lib/de-donde-viene";
import { createRoot } from "react-dom/client";
import App from "./App";
import { preparar } from "./idioma/contexto";
import { enLaApp } from "./lib/en-la-app";
import { escucharFallos } from "./lib/fallos";
import "./styles.css";
import "./media.css";

anotarLlegada();
escucharFallos();

// Register PWA service worker for offline support and fast loading
if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  window.addEventListener("load", () => {
    // Al tocar un aviso, el service worker pide navegar DENTRO de la app (sin recargar).
    navigator.serviceWorker.addEventListener("message", (event) => {
      const data = event.data as { type?: string; url?: string } | null;
      if (data?.type !== "avivando:navigate" || typeof data.url !== "string") return;
      const target = new URL(data.url, window.location.origin);
      if (target.origin !== window.location.origin) return;
      window.history.pushState({}, "", target.pathname + target.search + target.hash);
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    navigator.serviceWorker.register("/sw.js").then(
      (registration) => {
        console.log("SW registered:", registration.scope);

        // Versión nueva: se avisa (AppStatus ofrece "Actualizar") en lugar de recargar sola.
        // Recargar sin avisar cortaba la radio y lo que la persona estaba escribiendo.
        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          // En la primera visita no hay ninguno anterior: el que se instala toma el control con
          // clients.claim() (sw.js) y al activarse ya hay "controller", pero no es una versión nueva.
          // Por eso se mira si ya había uno controlando la página ANTES de que empezara a instalarse.
          const habiaOtro = !!navigator.serviceWorker.controller;
          if (newWorker && habiaOtro) {
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "activated" && navigator.serviceWorker.controller) {
                window.dispatchEvent(new CustomEvent("avivando:update-ready"));
              }
            });
          }
        });

        // Check for SW updates frequently (every 5 minutes)
        setInterval(() => registration.update(), 5 * 60 * 1000);

        // Also check for updates immediately
        registration.update();
      },
      (error) => {
        console.log("SW registration failed:", error);
      }
    );
  });
}

// Tras una publicación, una pestaña abierta con la versión anterior puede pedir un
// trozo de código que ya no existe (PDF, capturas…): recargar trae la versión nueva.
// Como mucho una vez por minuto, para no entrar en bucle si falla la red.
window.addEventListener("vite:preloadError", (event) => {
  try {
    const last = Number(sessionStorage.getItem("avivando:recarga-version") || 0);
    if (Date.now() - last < 60_000) return;
    sessionStorage.setItem("avivando:recarga-version", String(Date.now()));
  } catch {
    // Sin sessionStorage (modo privado estricto): mejor no recargar que arriesgar un bucle.
    return;
  }
  event.preventDefault();
  window.location.reload();
});

// Si la persona eligió otra lengua, su catálogo se baja antes de pintar (como mucho 2,5 s), para no mostrar la
// página un instante en español.
// Dentro de la aplicación del teléfono, antes también se pone en su sitio lo que allí falta (compartir, guardar, imprimir);
// si ese archivo se demora, la página no lo espera.
const listaLaApp = enLaApp()
  ? Promise.race([import("./lib/app-puente").then((m) => m.prepararApp()).catch(() => {}), new Promise((r) => setTimeout(r, 4000))])
  : null;
void Promise.all([preparar(), listaLaApp]).finally(() => {
  createRoot(document.getElementById("root")!).render(<App />);
});
