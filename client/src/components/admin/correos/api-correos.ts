// Los correos listos de la Administración (server/correos.ts): las personas con la parte del camino en la que van, el
// envío y lo que ya se envió.
import { useEffect, useMemo, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CorreoEnviado, CorreosVista, DestinoId, EstadoCorreo, FichaDeCorreos, PersonaCorreo, PlantillaId, RespuestaEnvio, TextoDeCorreo } from "@shared/correos";

/** Las personas con la parte del camino en que van; también dice quién tiene la aplicación. */
export const PERSONAS = "/api/admin/correos/personas";
const HISTORIAL = "/api/admin/correos/historial";
const FICHA = "/api/admin/correos/ficha";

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

const enCola = (correos?: readonly { estado: EstadoCorreo }[]) => !!correos?.some((c) => c.estado === "en-cola");
/** Cuando terminan de salir los que iban en camino se refresca la lista de personas: a quien no le llegó se le puede escribir otra vez. */
function useAlTerminar(enCamino: boolean) {
  const cliente = useQueryClient();
  const antes = useRef(enCamino);
  useEffect(() => {
    if (antes.current && !enCamino) void cliente.invalidateQueries({ queryKey: [PERSONAS] });
    antes.current = enCamino;
  }, [enCamino, cliente]);
}

/** Lo enviado a todos. Mientras haya correos en camino se vuelve a preguntar solo. */
export function useHistorialCorreos() {
  const historial = useQuery<{ correos: CorreoEnviado[] }, Error>({
    queryKey: [HISTORIAL], queryFn: () => pedir(HISTORIAL), staleTime: 30_000, refetchInterval: (q) => (enCola(q.state.data?.correos) ? 4000 : false),
  });
  useAlTerminar(enCola(historial.data?.correos));
  return historial;
}

/** Todos los correos de una persona: los de la Administración y los que la web manda sola. */
export function useFichaDeCorreos(persona: number | undefined) {
  const ficha = useQuery<FichaDeCorreos, Error>({
    queryKey: [FICHA, persona], queryFn: () => pedir(`${FICHA}/${persona}`), enabled: !!persona, staleTime: 30_000, refetchInterval: (q) => (enCola(q.state.data?.correos) ? 4000 : false),
  });
  useAlTerminar(enCola(ficha.data?.correos));
  return ficha;
}

/** Lo que decía uno de los listos («e12»); se pide al abrirlo. */
export function useTextoDeCorreo(clave: string, abierto: boolean) {
  return useQuery<TextoDeCorreo, Error>({ queryKey: ["/api/admin/correos/texto", clave], queryFn: () => pedir(`/api/admin/correos/texto/${clave.slice(1)}`), enabled: abierto && clave.startsWith("e"), staleTime: Infinity });
}

/** Después de escribirle a alguien (o de aprobar una cuenta) cambian la lista y lo enviado. */
export function useRefrescarCorreos() {
  const cliente = useQueryClient();
  return () => {
    void cliente.invalidateQueries({ queryKey: [PERSONAS] });
    void cliente.invalidateQueries({ queryKey: [HISTORIAL] });
    void cliente.invalidateQueries({ queryKey: [FICHA] });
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
