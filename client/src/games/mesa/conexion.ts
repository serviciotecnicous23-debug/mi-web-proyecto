/**
 * La conexión de los juegos que se juegan desde afuera (los de mesa y «¿Quién es sabio?»): la misma red de la ciudad
 * (server/ciudad-red.ts), pero sin entrar en ella. Con `?mesa=1` solo llega lo de mi sala, las llamadas, los duelos y las invitaciones. Si se corta, vuelve sola, esperando cada vez más.
 */
import { useEffect, useState, useSyncExternalStore } from "react";
import { RED_RUTA, type RedEntra } from "@shared/ciudad";
import type { PatioEstado, SalaAbierta } from "@shared/juegos-grupo";
import { juegosRed, pedirJuegos } from "@/games/templo/juegos-red";
import { sabioRed } from "@/games/templo/sabio-red";
import { vozRed } from "@/games/voz/voz-red";
import { useAuth } from "@/hooks/use-auth";

export type Puerta = "mirando" | "entrar" | "revision" | "personaje" | "lista" | "error";

let pedido: { cuenta: number; at: number; r: ReturnType<typeof pedirJuegos<PatioEstado>> } | null = null;
/** (la misma respuesta sirve a todas las piezas que preguntan al abrir una página) */
function mirarPatio(cuenta: number, deNuevo: boolean) {
  if (deNuevo || pedido?.cuenta !== cuenta || Date.now() - pedido.at > 5000) pedido = { cuenta, at: Date.now(), r: pedirJuegos<PatioEstado>("") };
  return pedido.r;
}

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
    void mirarPatio(cuenta, vez > 0).then((r) => vigente && setPuerta(r.ok ? "lista" : r.status === 401 ? "entrar" : r.status === 403 ? "revision" : r.status === 404 ? "personaje" : "error"));
    return () => {
      vigente = false;
    };
  }, [cuenta, isLoading, vez]);
  return [puerta, () => setVez((n) => n + 1)];
}

/** Las salas de mesa abiertas donde está alguien que conozco (se vuelven a mirar cada 20 segundos). */
export function useSalasDeAmigos(): SalaAbierta[] {
  const [puerta] = usePuerta();
  const cuenta = useAuth().user?.id;
  const [salas, setSalas] = useState<SalaAbierta[]>([]);
  useEffect(() => {
    if (puerta !== "lista" || !cuenta) return;
    const mirar = (deNuevo: boolean) => void mirarPatio(cuenta, deNuevo).then((r) => r.data && setSalas(r.data.salas.filter((s) => (s.juego === "mesa" || s.juego === "vivo") && s.mesa)));
    mirar(false);
    const t = setInterval(() => !document.hidden && mirar(true), 20_000);
    return () => clearInterval(t);
  }, [puerta, cuenta]);
  return salas;
}

type EstadoRed = "conectando" | "conectado" | "sin-red";
let usos = 0;
let ws: WebSocket | null = null;
let estado: EstadoRed = "conectando";
let espera = 1000;
let luego: ReturnType<typeof setTimeout> | undefined;
const oyentes = new Set<() => void>();
const verEstado = () => estado;
const alCambiar = (f: () => void) => (oyentes.add(f), () => void oyentes.delete(f));
function poner(e: EstadoRed) {
  if (e === estado) return;
  estado = e;
  for (const f of oyentes) f();
}

function abrir() {
  clearTimeout(luego);
  if (!usos || ws) return;
  const w = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}${RED_RUTA}?mesa=1`);
  ws = w;
  w.onopen = () => {
    espera = 1000;
    poner("conectado");
    void juegosRed.cargar();
  };
  w.onmessage = (ev) => {
    let m: RedEntra;
    try {
      m = JSON.parse(String(ev.data)) as RedEntra;
    } catch {
      return;
    }
    if (m.t === "sala") juegosRed.recibir(m.v, m.motivo);
    else if (m.t === "sala-invitacion") juegosRed.invitacion(m.i);
    else if (m.t === "sala-voz") vozRed.senal(m.s);
    else if (m.t === "sala-van") juegosRed.van(m.l);
    else sabioRed.recibir(m);
  };
  w.onclose = (ev) => {
    if (ws !== w) return;
    ws = null;
    poner("sin-red");
    // si la cerró el servidor (hay muchas pantallas abiertas o lo sacaron), no se insiste: al volver a mirar esta página
    if (!usos || ev.code >= 4000) return;
    luego = setTimeout(abrir, espera);
    espera = Math.min(20_000, espera * 1.8);
  };
}

function alVolver() {
  if (document.hidden || ws) return;
  espera = 1000;
  abrir();
}

let dicho = 0, porDecir: ReturnType<typeof setTimeout> | null = null;
/** «Todos a la vez»: cuántos puntos llevo, para que los demás me vean avanzar (lo que cuenta es lo que se entrega). */
export function decirPuntos(n: number) {
  dicho = n;
  porDecir ??= setTimeout(() => {
    porDecir = null;
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ t: "voy", n: Math.max(0, Math.round(dicho)) }));
  }, 500);
}

/** Es una sola para toda la zona de juegos, aunque la usen varias piezas a la vez; al pasar de una página a otra no se corta. */
export function useConexionMesa(activa: boolean): EstadoRed {
  useEffect(() => {
    if (!activa) return;
    usos++;
    abrir();
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      usos--;
      setTimeout(() => {
        if (usos) return;
        clearTimeout(luego);
        document.removeEventListener("visibilitychange", alVolver);
        const w = ws;
        ws = null;
        poner("conectando");
        w?.close();
      }, 1500);
    };
  }, [activa]);
  return useSyncExternalStore(alCambiar, verEstado, verEstado);
}
