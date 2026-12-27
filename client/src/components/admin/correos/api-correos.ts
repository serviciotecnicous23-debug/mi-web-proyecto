// Los correos listos de la Administración (server/correos.ts): las personas con la parte del camino en la que van, el
// envío y lo que ya se envió.
import { useEffect, useMemo, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CorreoEnviado, CorreosVista, DestinoId, PersonaCorreo, PlantillaId, RespuestaEnvio } from "@shared/correos";

/** Las personas con la parte del camino en que van; también dice quién tiene la aplicación. */
export const PERSONAS = "/api/admin/correos/personas";
const HISTORIAL = "/api/admin/correos/historial";

async function pedir<T>(url: string, cuerpo?: unknown): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    ...(cuerpo === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) }),
  });
  const datos = await res.json().catch(() => null);
  if (!res.ok) throw new Error(datos?.message || (res.status === 429 ? "Hiciste muchas cosas seguidas. Espera un minuto." : "No se pudo. Intenta otra vez."));
  return datos as T;
}

export function useCorreos(activo = true) {
  return useQuery<CorreosVista, Error>({ queryKey: [PERSONAS], queryFn: () => pedir(PERSONAS), enabled: activo, staleTime: 60_000 });
}

/** Las personas por su id, para una lista que ya las muestra (Miembros, Solicitudes, los alumnos). */
export function usePersonasCorreo(activo = true): ReadonlyMap<number, PersonaCorreo> {
  const { data } = useCorreos(activo);
  return useMemo(() => new Map(data?.personas.map((p) => [p.id, p])), [data]);
}

/**
 * Lo enviado (a todos, o a una persona). Mientras haya correos en camino se vuelve a preguntar solo; cuando terminan de
 * salir se refresca también la lista de personas, porque a quien no le llegó se le puede escribir otra vez.
 */
export function useHistorialCorreos(persona?: number, activo = true) {
  const cliente = useQueryClient();
  const historial = useQuery<{ correos: CorreoEnviado[] }, Error>({
    queryKey: [HISTORIAL, persona ?? "todos"],
    queryFn: () => pedir(persona ? `${HISTORIAL}?persona=${persona}` : HISTORIAL),
    enabled: activo,
    staleTime: 30_000,
    refetchInterval: (q) => (q.state.data?.correos.some((c) => c.estado === "en-cola") ? 4000 : false),
  });
  const enCamino = !!historial.data?.correos.some((c) => c.estado === "en-cola");
  const antes = useRef(enCamino);
  useEffect(() => {
    if (antes.current && !enCamino) void cliente.invalidateQueries({ queryKey: [PERSONAS] });
    antes.current = enCamino;
  }, [enCamino, cliente]);
  return historial;
}

/** Después de escribirle a alguien (o de aprobar una cuenta) cambian la lista y lo enviado. */
export function useRefrescarCorreos() {
  const cliente = useQueryClient();
  return () => {
    void cliente.invalidateQueries({ queryKey: [PERSONAS] });
    void cliente.invalidateQueries({ queryKey: [HISTORIAL] });
  };
}

export type PedidoCorreo = { para: number[]; plantilla: PlantillaId; destino?: DestinoId | null; asunto?: string | null; texto?: string | null };

export function useEnviarCorreo() {
  const refrescar = useRefrescarCorreos();
  return useMutation<RespuestaEnvio, Error, PedidoCorreo>({ mutationFn: (p) => pedir("/api/admin/correos/enviar", p), onSettled: refrescar });
}

export function useReintentar() {
  const refrescar = useRefrescarCorreos();
  return useMutation<RespuestaEnvio, Error, string>({ mutationFn: (lote) => pedir("/api/admin/correos/reintentar", { lote }), onSettled: refrescar });
}

/** Anota que se le escribió por WhatsApp (el mensaje lo manda la persona desde su teléfono). */
export function useAnotarWhatsapp() {
  const refrescar = useRefrescarCorreos();
  return useMutation<unknown, Error, PedidoCorreo>({ mutationFn: (p) => pedir("/api/admin/correos/whatsapp", p), onSettled: refrescar });
}
