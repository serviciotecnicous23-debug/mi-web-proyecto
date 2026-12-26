// Lo que el panel hace en Comunidad y en Sitio: contestar los mensajes de contacto, mandar avisos, cambiar los textos de la web
// y saber cuántos van a cada evento.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { leer, pedir } from "@/components/admin/miembros/api-miembros";
import { CLAVE_TEXTOS } from "@/hooks/use-textos-web";
import type { AlcanceAvisos, Aviso, AvisoEnviado } from "@shared/avisos-panel";
import type { RespuestaContacto } from "@shared/contacto";
import type { AsistenciaEventos } from "@shared/eventos-panel";
import type { TextosDelPanel } from "@shared/textos-panel";
import type { Anuncio, ParTexto } from "@shared/textos-web";

const MENSAJES = "/api/admin/messages";
const RESPUESTAS = ["admin", "contacto", "respuestas"];
export const useRespuestas = () => useQuery<RespuestaContacto[], Error>({ queryKey: RESPUESTAS, queryFn: () => leer(`${MENSAJES}/respuestas`), staleTime: 60_000 });

/** Marcar leído o sin leer, contestar y borrar. */
export function useMensajes() {
  const cliente = useQueryClient();
  const refrescar = () => Promise.all([cliente.invalidateQueries({ queryKey: [MENSAJES] }), cliente.invalidateQueries({ queryKey: RESPUESTAS })]);
  return {
    leido: useMutation<unknown, Error, number>({ mutationFn: (id) => pedir("PATCH", `${MENSAJES}/${id}/toggle-read`), onSuccess: refrescar }),
    responder: useMutation<unknown, Error, { id: number; texto: string }>({ mutationFn: ({ id, texto }) => pedir("POST", `${MENSAJES}/${id}/responder`, { texto }), onSuccess: refrescar }),
    borrar: useMutation<unknown, Error, number>({ mutationFn: (id) => pedir("DELETE", `${MENSAJES}/${id}`), onSuccess: refrescar }),
  };
}

const AVISOS = "/api/admin/avisos";
export const useAlcance = (enabled = true) => useQuery<AlcanceAvisos, Error>({ enabled, queryKey: [AVISOS, "alcance"], queryFn: () => leer(`${AVISOS}/alcance`), staleTime: 60_000 });
export const useAvisosEnviados = () => useQuery<AvisoEnviado[], Error>({ queryKey: [AVISOS, "enviados"], queryFn: () => leer(AVISOS), staleTime: 30_000 });
export function useMandarAviso() {
  const cliente = useQueryClient();
  return useMutation<{ personas: number }, Error, Aviso>({
    mutationFn: async (aviso) => (await pedir("POST", AVISOS, aviso)).json(),
    onSuccess: () => cliente.invalidateQueries({ queryKey: [AVISOS, "enviados"] }),
  });
}

const TEXTOS = "/api/admin/textos";
export const useTextosDelPanel = () => useQuery<TextosDelPanel, Error>({ queryKey: [TEXTOS], queryFn: () => leer(TEXTOS), staleTime: 30_000 });
/** Guarda un texto, el anuncio o el enlace del grupo; vacío, vuelve a lo de siempre (o se quita). */
export function useGuardarTexto() {
  const cliente = useQueryClient();
  return useMutation<{ clave: string; quitado: boolean }, Error, { clave: string; cuerpo: ParTexto | Partial<Anuncio> | { enlace: string } }>({
    mutationFn: async ({ clave, cuerpo }) => (await pedir("PUT", `${TEXTOS}/${clave}`, cuerpo)).json(),
    onSuccess: () => Promise.all([cliente.invalidateQueries({ queryKey: [TEXTOS] }), cliente.invalidateQueries({ queryKey: CLAVE_TEXTOS }), cliente.invalidateQueries({ queryKey: ["/api/admin/whatsapp-link"] })]),
  });
}

export const useAsistencia = () => useQuery<AsistenciaEventos, Error>({ queryKey: ["admin", "eventos", "asistencia"], queryFn: () => leer("/api/admin/eventos/asistencia"), staleTime: 60_000 });
