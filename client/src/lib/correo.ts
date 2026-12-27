// Si la web puede mandar correos (la clave de Resend está puesta en el servidor). Sin ella, «Olvidé mi contraseña» y el
// aviso «Enviar verificación» prometían un correo que nunca salía: ahora ofrecen Contacto (server/routes.ts, /api/correo).
import { useQuery } from "@tanstack/react-query";

/** La dirección como buzón (sin espacios alrededor ni mayúsculas), como la cuenta el freno de los enlaces. */
export const buzonDe = (correo: string | null | undefined): string => (correo ?? "").trim().toLowerCase();

/**
 * (27-dic-2026) Si la respuesta es el tope del día del freno de «Enviar enlace» (server/freno-enlaces.ts): su 429 trae
 * `tope: true`. Los frenos generales de la web también contestan 429, pero esos pasan esperando un minuto.
 */
export function esTopeDeEnlaces(estado: number | undefined, datos: unknown): boolean {
  return estado === 429 && typeof datos === "object" && datos !== null && (datos as { tope?: unknown }).tope === true;
}

export function useCorreoActivo(): boolean | undefined {
  const { data } = useQuery<{ activo: boolean }>({
    queryKey: ["/api/correo"],
    queryFn: async () => {
      const r = await fetch("/api/correo");
      return r.ok ? r.json() : { activo: true };
    },
    staleTime: 10 * 60 * 1000,
    retry: false,
  });
  return data?.activo;
}
