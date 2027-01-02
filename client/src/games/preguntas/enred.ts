/** Lo de una sala en línea que usan igual la pantalla entera (EnSala) y la ventana de la ciudad (EnCiudad). */
import { useEffect, useState } from "react";
import type { SalaVista } from "@shared/juegos-grupo";
import { esPreguntas } from "@shared/preguntas-local";
import { juegosRed } from "@/games/templo/juegos-red";
import type { Vista } from "./Juego";

/** Lo que se hace en una sala: mandarlo al servidor, y decir por qué si no se pudo. */
export function useHace() {
  const [aviso, setAviso] = useState<string | null>(null);
  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(null), 3500);
    return () => clearTimeout(id);
  }, [aviso]);
  const manda = (ruta: string, body?: unknown) => void juegosRed.accion(ruta, body).then((r) => setAviso(r.ok ? null : r.message));
  return { aviso, hace: { responde: (opcion: string) => manda("/sala/responder", { opcion }), ayuda: () => manda("/sala/ayuda"), seguir: () => manda("/sala/seguir") } };
}
export const deSala = (sala: SalaVista): Vista | null => (sala.partida && esPreguntas(sala.partida.juego) ? (sala.partida as Vista) : null);
export const genteDe = (sala: SalaVista) => sala.miembros.map((m) => ({ pj: m.pj, nombre: m.nombre, equipo: m.equipo ?? null }));
