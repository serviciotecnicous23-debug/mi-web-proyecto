/**
 * La ciudad que corre y lo último que dijo el servidor de ella (con cómo cambiarlo). Va aparte de CiudadUI.tsx para que las
 * pantallas que también se abren sin la ciudad («¿Quién es sabio?» en /juegos/quien-es-sabio) no carguen toda su interfaz.
 */
import { createContext } from "react";
import type { CiudadEstado } from "@shared/ciudad";
import type { CiudadWorld } from "./ciudad/mundo";

export const CiudadCtx = createContext<{
  city: CiudadWorld | null;
  estado: CiudadEstado | null;
  setEstado?: (e: CiudadEstado) => void;
  /** Entrar a la casa por dentro (la tuya, o la de un vecino con su personajeId). */
  entrarACasa?: (o?: { personajeId?: number; remodelar?: boolean }) => void;
}>({ city: null, estado: null });
