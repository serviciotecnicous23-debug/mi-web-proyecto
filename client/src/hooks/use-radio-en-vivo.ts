import { useQuery } from "@tanstack/react-query";
import type { Directo } from "@shared/radio-ahora";
import { RUTAS } from "@shared/rutas-livianas";
import { enLaRadio } from "@/lib/incrustado";

/** Si alguien transmite en la radio ahora mismo: el programa y quién habla. Una pregunta por minuto para toda la página (server/radio-en-vivo.ts). */
export function useRadioEnVivo(mirar = true): Directo | null {
  const { data, isError } = useQuery({
    queryKey: [RUTAS.radio.enVivo],
    enabled: mirar && !enLaRadio(),
    queryFn: async (): Promise<{ vivo: Directo | null }> => {
      const r = await fetch(RUTAS.radio.enVivo, { credentials: "omit" });
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    },
    refetchInterval: 60_000,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    retry: false,
  });
  // si ya no se sabe, el letrero se quita: no se queda pegado
  return isError ? null : data?.vivo ?? null;
}
