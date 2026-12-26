import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Clase, Finanzas, MovimientoNuevo } from "@shared/finanzas";
import type { Sobra, SuscripcionNueva } from "@shared/suscripciones";
import { leer, pedir } from "../miembros/api-miembros";

const BASE = "/api/admin/finanzas";
const LUGAR: Record<Clase, string> = { entrada: "entradas", gasto: "gastos" };

export const useFinanzas = (enUrl: string) => useQuery<Finanzas, Error>({ queryKey: ["admin", "finanzas", enUrl], queryFn: () => leer(`${BASE}?${enUrl}`), enabled: !!enUrl, staleTime: 30_000, placeholderData: keepPreviousData });

function useRefrescar() {
  const cliente = useQueryClient();
  return () => Promise.all([cliente.invalidateQueries({ queryKey: ["admin", "finanzas"] }), cliente.invalidateQueries({ queryKey: ["admin", "informe"] })]);
}

export function useMovimientos() {
  const onSuccess = useRefrescar();
  return {
    /** `repetido`: ya hay uno igual ese día y no se guardó; con `otro` se guarda de todos modos. */
    guardar: useMutation<{ id?: number; repetido?: true }, Error, { clase: Clase; id?: number; datos: MovimientoNuevo; otro?: boolean }>({ mutationFn: async ({ clase, id, datos, otro }) => (await pedir(id ? "PATCH" : "POST", `${BASE}/${LUGAR[clase]}${id ? `/${id}` : ""}`, { ...datos, otro })).json(), onSuccess }),
    confirmar: useMutation<unknown, Error, number>({ mutationFn: (id) => pedir("POST", `${BASE}/entradas/${id}/confirmar`), onSuccess }),
    borrar: useMutation<unknown, Error, { clase: Clase; id: number }>({ mutationFn: ({ clase, id }) => pedir("DELETE", `${BASE}/${LUGAR[clase]}/${id}`), onSuccess }),
  };
}

export function useSuscripciones() {
  const onSuccess = useRefrescar();
  return {
    /** `gasto`: el movimiento anotado que pasa a ser uno de sus pagos. `todos`: lo que se corrige cambia también en los pagos de antes. */
    guardar: useMutation<{ id: number; pagos?: number; sobran?: Sobra[] }, Error, { id?: number; datos: SuscripcionNueva; gasto?: number; todos?: boolean }>({ mutationFn: async ({ id, datos, ...mas }) => (await pedir(id ? "PATCH" : "POST", `${BASE}/suscripciones${id ? `/${id}` : ""}`, { ...datos, ...mas })).json(), onSuccess }),
    borrar: useMutation<unknown, Error, number>({ mutationFn: (id) => pedir("DELETE", `${BASE}/suscripciones/${id}`), onSuccess }),
  };
}
