/**
 * La conexión de los juegos que se juegan desde afuera (los de mesa y «¿Quién es sabio?»): la misma red de la ciudad
 * (server/ciudad-red.ts), pero sin entrar en ella. Con `?mesa=1` solo llega lo de mi sala, las llamadas, los duelos y las invitaciones. Si se corta, vuelve sola, esperando cada vez más;
 * y si el servidor no la tiene (se publicó una versión nueva, o el teléfono durmió), juegos-red.ts pide otra con `otraVez`.
 */
import { useEffect, useState, useSyncExternalStore } from "react";
import { OTRO_SERVIDOR, RED_RUTA, type RedEntra } from "@shared/ciudad";
import type { PatioEstado, SalaAbierta, SalaVista } from "@shared/juegos-grupo";
import { juegosRed, mandarVoz, pedirJuegos, ponerConexion } from "@/games/templo/juegos-red";
import { sabioRed } from "@/games/templo/sabio-red";
import { vozRed } from "@/games/voz/voz-red";
import { useAuth } from "@/hooks/use-auth";
import { llegoApunta, olvidaApunta, ponerMandaApunta } from "./apunta";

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
let abierta: number | null = null;
const esperan: (() => void)[] = [];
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
  w.binaryType = "arraybuffer";
  w.onopen = () => {
    if (ws !== w) return;
    espera = 1000;
    abierta = Date.now();
    poner("conectado");
    for (const f of esperan.splice(0)) f();
    void juegosRed.cargar();
  };
  w.onmessage = (ev) => {
    if (ev.data instanceof ArrayBuffer) return vozRed.trozo(ev.data);
    let m: RedEntra;
    try {
      m = JSON.parse(String(ev.data)) as RedEntra;
    } catch {
      return;
    }
    if (m.t === "sala") {
      // con otra jugada u otro turno, la puntería que había ya no vale
      const j = jugadaDe(m.v);
      if (j !== jugada) olvidaApunta();
      jugada = j;
      juegosRed.recibir(m.v, m.motivo);
    } else if (m.t === "sala-apunta") llegoApunta(m.de, m.d);
    else if (m.t === "sala-invitacion") juegosRed.invitacion(m.i);
    else if (m.t === "sala-voz") vozRed.senal(m.s);
    else if (m.t === "sala-van") juegosRed.van(m.l);
    else sabioRed.recibir(m);
  };
  w.onclose = (ev) => {
    if (ws !== w) return;
    ws = null;
    abierta = null;
    olvidaApunta();
    // mi sala pasó al servidor de la versión nueva: se entra con él ya mismo, sin decir que se cortó
    if (usos && ev.code === OTRO_SERVIDOR) return void (luego = setTimeout(abrir, 100 + Math.random() * 300));
    poner("sin-red");
    // si la cerró el servidor (hay muchas pantallas abiertas o lo sacaron), no se insiste: al volver a mirar esta página
    if (!usos || ev.code >= 4000) return;
    luego = setTimeout(abrir, espera);
    espera = Math.min(20_000, espera * 1.8);
  };
}

const laMia = {
  desde: () => abierta,
  voz: (b: Uint8Array<ArrayBuffer>) => mandarVoz(ws, b),
  otraVez() {
    if (!usos) return Promise.resolve();
    // (si ya se está abriendo una, se espera a esa)
    if (ws?.readyState !== WebSocket.CONNECTING) {
      const vieja = ws;
      ws = null;
      abierta = null;
      vieja?.close();
      espera = 1000;
      abrir();
    }
    return new Promise<void>((listo) => {
      esperan.push(listo);
      setTimeout(listo, 4000);
    });
  },
};
let soltarla: (() => void) | null = null;

let ocultaAt = 0;
function alVolver() {
  if (document.hidden) return void (ocultaAt = Date.now());
  if (ws) {
    // volvió de otra aplicación (de mandar el código, por ejemplo): se mira si la conexión sigue viva y cómo va la sala
    if (Date.now() - ocultaAt > 8000) void juegosRed.cargar();
    return;
  }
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

/** Por dónde va la partida de mesa de mi sala (vacío si no hay). */
const jugadaDe = (v: SalaVista | null) => (v?.partida?.juego === "mesa" ? `${v.codigo} ${v.partida.mesa.ultima?.n ?? 0} ${v.partida.mesa.juegan}` : "");
let jugada = "";

let apuntado = 0, porApuntar: ReturnType<typeof setTimeout> | null = null, miApunta: number[] = [];
/** El pool: cómo voy apuntando, para que el otro lo vea. Sale a lo más cada 110 ms, y lo último siempre sale. */
export function decirApunta(d: number[]) {
  miApunta = d.map(Math.round);
  porApuntar ??= setTimeout(() => {
    porApuntar = null;
    apuntado = Date.now();
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ t: "apunta", d: miApunta }));
  }, Math.max(0, apuntado + 110 - Date.now()));
}
let soltarApunta: (() => void) | null = null;

/** Es una sola para toda la zona de juegos, aunque la usen varias piezas a la vez; al pasar de una página a otra no se corta. */
export function useConexionMesa(activa: boolean): EstadoRed {
  useEffect(() => {
    if (!activa) return;
    usos++;
    soltarla = ponerConexion(laMia);
    soltarApunta = ponerMandaApunta(decirApunta);
    abrir();
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      usos--;
      setTimeout(() => {
        if (usos) return;
        clearTimeout(luego);
        document.removeEventListener("visibilitychange", alVolver);
        soltarla?.();
        soltarApunta?.();
        olvidaApunta();
        const w = ws;
        ws = null;
        abierta = null;
        poner("conectando");
        w?.close();
      }, 1500);
    };
  }, [activa]);
  return useSyncExternalStore(alCambiar, verEstado, verEstado);
}
