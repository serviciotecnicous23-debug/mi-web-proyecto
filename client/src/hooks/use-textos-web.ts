// Lo que la Administración cambió de los textos de la web y el anuncio de la portada (panel → Sitio → Textos). Se recuerda en
// este equipo lo último que llegó: así la página no enseña un momento el texto de antes.
import { useQuery } from "@tanstack/react-query";
import { TEXTOS_ORIGINALES, type ClaveTexto, type ParTexto, type TextosPublicos } from "@shared/textos-web";

const RECUERDO = "avivando:textos";
export const CLAVE_TEXTOS = ["textos-web"];

function recordado(): TextosPublicos | undefined {
  try {
    return JSON.parse(localStorage.getItem(RECUERDO) ?? "null") ?? undefined;
  } catch {
    return undefined;
  }
}

export function useTextosWeb(): TextosPublicos | undefined {
  return useQuery<TextosPublicos>({
    queryKey: CLAVE_TEXTOS,
    queryFn: async () => {
      const r = await fetch("/api/textos");
      if (!r.ok) throw new Error(String(r.status));
      const datos: TextosPublicos = await r.json();
      try {
        localStorage.setItem(RECUERDO, JSON.stringify(datos));
      } catch { /* sin lugar o en privado: se piden otra vez */ }
      return datos;
    },
    initialData: recordado,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60_000,
    retry: false,
  }).data;
}

/** Un texto de la web: el que puso la Administración o, si no lo cambió, el de siempre. */
export function useTexto(clave: ClaveTexto): Required<ParTexto> {
  const cambiado = useTextosWeb()?.textos[clave];
  return { titulo: "", texto: "", ...TEXTOS_ORIGINALES[clave], ...cambiado };
}
