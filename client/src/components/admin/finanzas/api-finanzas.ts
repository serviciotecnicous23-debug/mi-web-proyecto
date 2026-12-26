import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Clase, Finanzas, MovimientoNuevo } from "@shared/finanzas";
import { leer, pedir } from "../miembros/api-miembros";

const BASE = "/api/admin/finanzas";
const LUGAR: Record<Clase, string> = { entrada: "entradas", gasto: "gastos" };

export const useFinanzas = (enUrl: string) => useQuery<Finanzas, Error>({ queryKey: ["admin", "finanzas", enUrl], queryFn: () => leer(`${BASE}?${enUrl}`), enabled: !!enUrl, staleTime: 30_000, placeholderData: keepPreviousData });

export function useMovimientos() {
  const cliente = useQueryClient();
  const onSuccess = () => Promise.all([cliente.invalidateQueries({ queryKey: ["admin", "finanzas"] }), cliente.invalidateQueries({ queryKey: ["admin", "informe"] })]);
  return {
    guardar: useMutation<unknown, Error, { clase: Clase; id?: number; datos: MovimientoNuevo }>({ mutationFn: ({ clase, id, datos }) => pedir(id ? "PATCH" : "POST", `${BASE}/${LUGAR[clase]}${id ? `/${id}` : ""}`, datos), onSuccess }),
    confirmar: useMutation<unknown, Error, number>({ mutationFn: (id) => pedir("POST", `${BASE}/entradas/${id}/confirmar`), onSuccess }),
    borrar: useMutation<unknown, Error, { clase: Clase; id: number }>({ mutationFn: ({ clase, id }) => pedir("DELETE", `${BASE}/${LUGAR[clase]}/${id}`), onSuccess }),
  };
}
