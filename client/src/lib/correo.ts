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

/** La marca de lo que vale para cualquier dirección de la cuenta: el tope de la cuenta, que cambiar de correo no abre. */
export const CUALQUIER_DIRECCION = "*";

/** Si ese tope es el de la cuenta (su 429 trae `todasLasDirecciones: true`): vale para cualquier dirección. */
export function topeDeTodasLasDirecciones(datos: unknown): boolean {
  return typeof datos === "object" && datos !== null && (datos as { todasLasDirecciones?: unknown }).todasLasDirecciones === true;
}

/** Si lo que pasó con el último pedido (`para`: su dirección, o CUALQUIER_DIRECCION) vale para la dirección de ahora. */
export const valeParaLaDireccion = (para: string, actual: string): boolean => para === CUALQUIER_DIRECCION || para === actual;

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
