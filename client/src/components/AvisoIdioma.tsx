// A quien llega con el navegador en otra lengua (y sin el español en su lista) se le ofrece una vez ver la web en
// la suya. El aviso ya viene escrito en esa lengua (shared/idioma.ts), así que no espera a ningún catálogo.
import { useEffect, useState } from "react";
import { Languages, X } from "lucide-react";
import { CLAVE_AVISO_IDIOMA, CLAVE_IDIOMA, idiomaSugerido, type Idioma } from "@shared/idioma";
import { IDIOMAS_LISTOS, useIdioma } from "@/idioma/contexto";

function leer(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return "sin-almacen";
  }
}

export function AvisoIdioma() {
  const { cambiar } = useIdioma();
  const [sugerido, setSugerido] = useState<Idioma | null>(null);

  useEffect(() => {
    if (leer(CLAVE_IDIOMA) || leer(CLAVE_AVISO_IDIOMA)) return;
    const s = idiomaSugerido(navigator.languages?.length ? navigator.languages : [navigator.language]);
    if (s && IDIOMAS_LISTOS.some((i) => i.codigo === s.codigo)) {
      const id = window.setTimeout(() => setSugerido(s), 1200);
      return () => window.clearTimeout(id);
    }
  }, []);

  if (!sugerido) return null;
  const cerrar = () => {
    try {
      localStorage.setItem(CLAVE_AVISO_IDIOMA, "visto");
    } catch {
      // nada
    }
    setSugerido(null);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      lang={sugerido.codigo}
      dir={sugerido.dir}
      data-no-traducir
      translate="no"
      className="fixed inset-x-3 z-[60] mx-auto max-w-md animate-in slide-in-from-bottom-4 fade-in rounded-2xl border border-primary/30 bg-background/95 p-4 shadow-2xl backdrop-blur sm:left-auto sm:right-4 sm:mx-0"
      style={{ bottom: "calc(var(--app-tabbar-h, 0px) + 12px)" }}
      data-testid="aviso-idioma"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
          <Languages className="h-5 w-5" />
        </span>
        <p className="flex-1 pt-1 text-sm font-medium leading-snug">{sugerido.aviso.pregunta}</p>
        <button type="button" onClick={cerrar} className="rounded-lg p-1 text-muted-foreground hover:bg-muted" aria-label={sugerido.aviso.no}>
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={cerrar} className="rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted" data-testid="aviso-idioma-no">
          {sugerido.aviso.no}
        </button>
        <button
          type="button"
          onClick={() => {
            cerrar();
            void cambiar(sugerido.codigo);
          }}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow hover:bg-primary/90"
          data-testid="aviso-idioma-si"
        >
          {sugerido.aviso.si}
        </button>
      </div>
    </div>
  );
}
