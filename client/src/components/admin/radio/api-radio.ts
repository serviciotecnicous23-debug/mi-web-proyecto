// Lo que el panel sabe y cambia de la radio y de la transmisión en vivo.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { leer, pedir } from "@/components/admin/miembros/api-miembros";
import type { EnVivo, Funcion } from "@shared/en-vivo";
import { AZURACAST_STATION_SHORTCODE, DEFAULT_AZURACAST_BASE_URL, leerHorario, type RadioProgram } from "@shared/radio";
import { leerRadio, type RadioAhora } from "@shared/radio-ahora";
import { api } from "@shared/routes";

/** Lo que suena, directo de la radio (su dirección pública lo da a cualquiera). */
export const useRadioAhora = () =>
  useQuery<RadioAhora, Error>({
    queryKey: ["admin", "radio", "ahora"],
    queryFn: async () => {
      const r = await fetch(`${DEFAULT_AZURACAST_BASE_URL}/api/nowplaying/${AZURACAST_STATION_SHORTCODE}`, { cache: "no-store" });
      if (!r.ok) throw new Error("La radio no contesta.");
      return leerRadio(await r.json());
    },
    refetchInterval: 15_000, staleTime: 10_000, retry: 1,
  });

/** La programación de un día (AAAA-MM-DD, hora de Texas), también directo de la radio. */
export const useHorarioDeRadio = (dia: string) =>
  useQuery<RadioProgram[], Error>({
    queryKey: ["admin", "radio", "horario", dia],
    queryFn: async () => {
      const r = await fetch(`${DEFAULT_AZURACAST_BASE_URL}/api/station/${AZURACAST_STATION_SHORTCODE}/schedule?rows=100&now=${dia}`, { cache: "no-store" });
      if (!r.ok) throw new Error("La radio no contesta.");
      return leerHorario(await r.json(), dia);
    },
    staleTime: 5 * 60_000, retry: 1,
  });

const EN_VIVO = api.admin.getLiveStream.path;
export const useEnVivo = () => useQuery<EnVivo, Error>({ queryKey: [EN_VIVO], queryFn: () => leer(EN_VIVO), staleTime: 10_000 });
export type CambioEnVivo = Partial<{ title: string; sourceUrl: string; isLive: boolean; funciones: Funcion[]; avisar: boolean }>;
export function useCambiarEnVivo() {
  const cliente = useQueryClient();
  return useMutation<EnVivo & { personas: number }, Error, CambioEnVivo>({
    mutationFn: async (cambio) => (await pedir("PATCH", "/api/admin/live-stream", cambio)).json(),
    onSuccess: () => cliente.invalidateQueries({ queryKey: [EN_VIVO] }),
  });
}
