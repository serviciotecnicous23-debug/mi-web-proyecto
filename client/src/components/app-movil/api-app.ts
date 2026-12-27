// Anotarse para probar la aplicación (server/app-movil.ts): con qué correo de Google, y si ya la puede instalar.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MiPrueba } from "@shared/app-movil";

const MIA = "/api/app/mia";
/** El correo «Ya puedes instalar» trae a los pasos sin pedir la cuenta: en el navegador del correo casi nunca está abierta. */
export const vieneAInstalar = () => new URLSearchParams(window.location.search).has("instalar");

async function pedir(metodo: "GET" | "PUT" | "DELETE", cuerpo?: unknown): Promise<MiPrueba> {
  const r = await fetch(MIA, { method: metodo, credentials: "include", ...(cuerpo ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) } : {}) });
  const datos = await r.json().catch(() => null);
  if (!r.ok) throw new Error(datos?.message || "No se pudo. Revisa tu conexión y vuelve a intentarlo.");
  return datos as MiPrueba;
}

export function useMiPrueba(conCuenta: boolean) {
  return useQuery<MiPrueba, Error>({ queryKey: [MIA], queryFn: () => pedir("GET"), enabled: conCuenta, staleTime: 60_000 });
}
/** Con un correo, se anota (o lo cambia); con null, se sale de la lista. */
export function useAnotarme() {
  const cliente = useQueryClient();
  return useMutation<MiPrueba, Error, string | null>({
    mutationFn: (correo) => (correo === null ? pedir("DELETE") : pedir("PUT", { correo })),
    onSuccess: (mia) => cliente.setQueryData([MIA], mia),
  });
}
