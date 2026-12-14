// El tiempo de estudio que se cuenta solo (13-dic-2026, pedido de Luis: «el reloj debería registrar en automático»).
// Mientras el alumno está en una página de estudio (práctica, examen, repaso, versículos, cuaderno, escrito) con la página
// a la vista y usándola (tocó, escribió o se movió en los últimos 2 minutos), se juntan los segundos y se mandan de a
// poco (POST /api/academia/estudio/auto). El servidor los suma a su día y nunca más que el tiempo que pasó de verdad
// (segundosAceptados, shared/academia-salon.ts). Las lecciones mandan su tiempo de lectura y el servidor lo suma también.
// Con el reloj de enfoque en marcha no se manda nada: ese reloj suma sus minutos al terminar (no se cuentan dos veces).
import { useEffect } from "react";
import { temporizadorEnMarcha } from "@/components/academia/salon/temporizador";

const PASO_MS = 5_000;
const SIN_USO_MS = 120_000;
const ENVIO_MS = 60_000;

export function useEstudioAuto(activo = true): void {
  useEffect(() => {
    if (!activo) return;
    let acumulado = 0;
    let ultimoUso = Date.now();
    let ultimoEnvio = Date.now();
    const usar = () => {
      ultimoUso = Date.now();
    };
    const enviar = () => {
      const segundos = Math.round(acumulado);
      if (segundos < 5) return;
      acumulado = 0;
      ultimoEnvio = Date.now();
      void fetch("/api/academia/estudio/auto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ segundos }),
        credentials: "include",
        keepalive: true,
      }).catch(() => undefined);
    };
    const reloj = window.setInterval(() => {
      if (document.visibilityState !== "visible" || Date.now() - ultimoUso > SIN_USO_MS || temporizadorEnMarcha()) return;
      acumulado += PASO_MS / 1000;
      if (Date.now() - ultimoEnvio >= ENVIO_MS) enviar();
    }, PASO_MS);
    const alOcultar = () => {
      if (document.visibilityState === "hidden") enviar();
    };
    const eventos = ["pointerdown", "keydown", "scroll", "touchstart", "wheel"] as const;
    for (const ev of eventos) window.addEventListener(ev, usar, { passive: true });
    document.addEventListener("visibilitychange", alOcultar);
    window.addEventListener("pagehide", enviar);
    return () => {
      window.clearInterval(reloj);
      for (const ev of eventos) window.removeEventListener(ev, usar);
      document.removeEventListener("visibilitychange", alOcultar);
      window.removeEventListener("pagehide", enviar);
      enviar();
    };
  }, [activo]);
}
