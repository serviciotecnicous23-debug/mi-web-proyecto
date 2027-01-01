// La aplicación en el panel (server/app-movil.ts): en qué va, quién la prueba y a quién falta agregar en Google Play.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PERSONAS } from "@/components/admin/correos/api-correos";
import { leer, pedir } from "@/components/admin/miembros/api-miembros";
import { CLAVE_TEXTOS } from "@/hooks/use-textos-web";
import type { AppDelPanel, EstadoApp } from "@shared/app-movil";
import type { NoSumada } from "@shared/app-panel";

const APP = "/api/admin/app";
export const useAppDelPanel = (enabled = true) => useQuery<AppDelPanel, Error>({ queryKey: [APP], queryFn: () => leer(APP), enabled, staleTime: 60_000 });

export function useCambiosDeLaApp() {
  const cliente = useQueryClient();
  // con cada cambio cambia también a quién se le puede escribir: se espera, para que la ventana del correo ya lo sepa
  const refrescar = () => Promise.all([APP, PERSONAS].map((clave) => cliente.invalidateQueries({ queryKey: [clave] })));
  return {
    ofrecer: useMutation<{ estado: EstadoApp }, Error, boolean>({
      mutationFn: async (ofrecer) => (await pedir("PUT", APP, { ofrecer })).json(),
      onSuccess: () => Promise.all([refrescar(), cliente.invalidateQueries({ queryKey: CLAVE_TEXTOS })]),
    }),
    /** Google aprobó la prueba (o todavía no). */
    abrirPrueba: useMutation<{ abierta: boolean }, Error, boolean>({ mutationFn: async (si) => (await pedir("PUT", `${APP}/abierta`, { si })).json(), onSuccess: refrescar }),
    /** Google ya contó a las doce (o todavía no). */
    marcarDoce: useMutation<{ doce: boolean }, Error, boolean>({ mutationFn: async (si) => (await pedir("PUT", `${APP}/doce`, { si })).json(), onSuccess: refrescar }),
    /** Sumar a la prueba a quienes tienen cuenta, con su Gmail. */
    sumar: useMutation<{ ids: number[]; fuera: NoSumada[] }, Error, number[]>({ mutationFn: async (ids) => (await pedir("POST", `${APP}/sumar`, { ids })).json(), onSuccess: refrescar }),
    agregados: useMutation<{ ids: number[] }, Error, number[]>({ mutationFn: async (ids) => (await pedir("POST", `${APP}/agregados`, { ids })).json(), onSuccess: refrescar }),
    quitar: useMutation<unknown, Error, number>({ mutationFn: (id) => pedir("DELETE", `${APP}/probadores/${id}`), onSuccess: refrescar }),
  };
}
