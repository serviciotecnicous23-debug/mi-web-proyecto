/**
 * La conexión de los juegos que se juegan desde afuera (los de mesa y «¿Quién es sabio?»): la misma red de la ciudad
 * (server/ciudad-red.ts), pero sin entrar en ella. Con `?mesa=1` solo llega lo de mi sala, los duelos y las invitaciones. Si se corta, vuelve sola, esperando cada vez más.
 */
import { useEffect, useRef, useState } from "react";
import { RED_RUTA, type RedEntra } from "@shared/ciudad";
import { juegosRed, pedirJuegos } from "@/games/templo/juegos-red";
import { useAuth } from "@/hooks/use-auth";

export type Puerta = "mirando" | "entrar" | "revision" | "personaje" | "lista" | "error";

/** ¿Puede jugar con otros? Necesita su cuenta, aprobada, y su personaje de Jerusalén en línea. */
export function usePuerta(): [Puerta, () => void] {
  const { user, isLoading } = useAuth();
  const [puerta, setPuerta] = useState<Puerta>("mirando");
  const [vez, setVez] = useState(0);
  const cuenta = user?.id ?? null;
  useEffect(() => {
    if (isLoading) return;
    if (!cuenta) return setPuerta("entrar");
    let vigente = true;
    void pedirJuegos("").then((r) => vigente && setPuerta(r.ok ? "lista" : r.status === 401 ? "entrar" : r.status === 403 ? "revision" : r.status === 404 ? "personaje" : "error"));
    return () => {
      vigente = false;
    };
  }, [cuenta, isLoading, vez]);
  return [puerta, () => setVez((n) => n + 1)];
}

export function useConexionMesa(activa: boolean, alOtro?: (m: RedEntra) => void): "conectando" | "conectado" | "sin-red" {
  const [estado, setEstado] = useState<"conectando" | "conectado" | "sin-red">("conectando");
  const otro = useRef(alOtro);
  otro.current = alOtro;
  useEffect(() => {
    if (!activa) return;
    let ws: WebSocket | null = null;
    let cerrado = false;
    let espera = 1000;
    let t: ReturnType<typeof setTimeout> | undefined;
    const abrir = () => {
      if (cerrado) return;
      ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}${RED_RUTA}?mesa=1`);
      ws.onopen = () => {
        espera = 1000;
        setEstado("conectado");
        void juegosRed.cargar();
      };
      ws.onmessage = (ev) => {
        let m: RedEntra;
        try {
          m = JSON.parse(String(ev.data)) as RedEntra;
        } catch {
          return;
        }
        if (m.t === "sala") juegosRed.recibir(m.v, m.motivo);
        else if (m.t === "sala-invitacion") juegosRed.invitacion(m.i);
        else otro.current?.(m);
      };
      ws.onclose = () => {
        ws = null;
        if (cerrado) return;
        setEstado("sin-red");
        t = setTimeout(abrir, espera);
        espera = Math.min(20_000, espera * 1.8);
      };
    };
    const alVolver = () => {
      if (document.hidden || ws) return;
      clearTimeout(t);
      espera = 1000;
      abrir();
    };
    document.addEventListener("visibilitychange", alVolver);
    abrir();
    return () => {
      cerrado = true;
      clearTimeout(t);
      document.removeEventListener("visibilitychange", alVolver);
      ws?.close();
    };
  }, [activa]);
  return estado;
}
