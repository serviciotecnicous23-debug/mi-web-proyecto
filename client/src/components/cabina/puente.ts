/**
 * Cómo se hablan la Cabina (la página de la radio) y estas partes suyas —el guion, los mensajes y los reportes—, que son páginas de la web
 * dentro de un marco. La Cabina dice si está al aire, si el micrófono está abierto y si Luis está hablando; de aquí salen los
 * mensajes sin leer y el aviso de que el teleprónter quiere toda la pantalla. Y el canal en vivo con el servidor.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { enLaCabina, origenDeLaRadio } from "@/lib/incrustado";

export type EstadoDeCabina = { alAire: boolean; desde: number | null; microfono: "abierto" | "cerrado" | "apagado"; cancion: string; quedan: number | null };

/** Este aparato (para no recibir de vuelta los cambios que mandó él mismo). */
export const ESTE_EQUIPO = Math.random().toString(36).slice(2, 12).padEnd(8, "0");

export function usePuente(quien: "guion" | "mensajes" | "reportes") {
  const origen = enLaCabina() ? origenDeLaRadio() : null;
  const [estado, setEstado] = useState<EstadoDeCabina | null>(null);
  const [visible, setVisible] = useState(true);
  const [conectada, setConectada] = useState(false);
  const voz = useRef({ hablando: false, cuando: 0 });

  const mandar = useCallback((tipo: string, datos: object = {}) => {
    if (origen) window.parent.postMessage({ af: quien, tipo, ...datos }, origen);
  }, [origen, quien]);

  useEffect(() => {
    if (!origen) return;
    const oir = (e: MessageEvent) => {
      if (e.origin !== origen || e.source !== window.parent || e.data?.af !== "cabina") return;
      const m = e.data;
      setConectada(true);
      if (m.tipo === "estado") {
        setEstado({
          alAire: m.alAire === true,
          desde: typeof m.desde === "number" ? m.desde : null,
          microfono: m.microfono === "abierto" || m.microfono === "cerrado" ? m.microfono : "apagado",
          cancion: typeof m.cancion === "string" ? m.cancion : "",
          quedan: typeof m.quedan === "number" ? m.quedan : null,
        });
      } else if (m.tipo === "visible") setVisible(m.si === true);
      else if (m.tipo === "voz") voz.current = { hablando: m.hablando === true, cuando: Date.now() };
    };
    window.addEventListener("message", oir);
    mandar("hola");
    return () => window.removeEventListener("message", oir);
  }, [origen, mandar]);

  /** Habla ahora (si la Cabina dejó de avisar, no). */
  const hablando = useCallback(() => voz.current.hablando && Date.now() - voz.current.cuando < 2500, []);
  return { conectada, estado, visible, hablando, mandar };
}

/** El canal en vivo del servidor. `alVolver`: se acaba de conectar y pudo perderse algo (`primera`: entre abrir la página y conectarse). */
export function useEnVivo(eventos: Record<string, (datos: any) => void>, alVolver: (primera: boolean) => void, encendido = true) {
  const ultimos = useRef({ eventos, alVolver });
  ultimos.current = { eventos, alVolver };
  const [conectado, setConectado] = useState(true);
  const nombres = Object.keys(eventos).join();
  useEffect(() => {
    if (!encendido || typeof EventSource === "undefined") return;
    let es: EventSource | null = null, primera = true, otra: ReturnType<typeof setTimeout> | undefined;
    const conectar = () => {
      es = new EventSource(`/api/radio/cabina/en-vivo?equipo=${ESTE_EQUIPO}`);
      es.addEventListener("listo", () => {
        setConectado(true);
        ultimos.current.alVolver(primera);
        primera = false;
      });
      for (const n of nombres.split(",")) es.addEventListener(n, (e) => ultimos.current.eventos[n]?.(JSON.parse((e as MessageEvent).data)));
      es.onerror = () => {
        setConectado(false);
        primera = false;
        // (el navegador vuelve solo si se cayó la red; si el servidor respondió un error, no: se abre otro)
        if (es?.readyState === EventSource.CLOSED) otra = setTimeout(conectar, 15_000);
      };
    };
    conectar();
    return () => {
      es?.close();
      clearTimeout(otra);
    };
  }, [encendido, nombres]);
  return conectado;
}

/** Entre el guion y los mensajes abiertos a la vez en el mismo navegador: «pon esto en el guion». */
const CANAL = "af-cabina", PENDIENTE = "cabina:para-el-guion";
export async function mandarAlGuion(texto: string): Promise<void> {
  const canal = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(CANAL);
  const recibido = canal && new Promise<boolean>((listo) => {
    canal.onmessage = (e) => e.data?.tipo === "puesto" && listo(true);
    setTimeout(() => listo(false), 400);
  });
  canal?.postMessage({ tipo: "al-guion", texto });
  if (!(await recibido)) {
    // el guion no está abierto: lo recoge cuando se abra
    const cola = JSON.parse(localStorage.getItem(PENDIENTE) ?? "[]") as string[];
    localStorage.setItem(PENDIENTE, JSON.stringify([...cola, texto].slice(-50)));
  }
  canal?.close();
}
export function useLoQueLlegaAlGuion(poner: (texto: string) => void, listo: boolean) {
  const ultimo = useRef(poner);
  ultimo.current = poner;
  useEffect(() => {
    if (!listo) return;
    const cola = JSON.parse(localStorage.getItem(PENDIENTE) ?? "[]") as string[];
    localStorage.removeItem(PENDIENTE);
    cola.forEach((t) => ultimo.current(t));
    if (typeof BroadcastChannel === "undefined") return;
    const canal = new BroadcastChannel(CANAL);
    canal.onmessage = (e) => {
      if (e.data?.tipo !== "al-guion" || typeof e.data.texto !== "string") return;
      ultimo.current(e.data.texto);
      canal.postMessage({ tipo: "puesto" });
    };
    return () => canal.close();
  }, [listo]);
}
