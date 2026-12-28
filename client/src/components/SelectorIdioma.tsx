// El botón de idioma de la barra de arriba y su lista. Los nombres de las lenguas van en su propia lengua (no se
// traducen) y al lado, en la lengua de la página, como los dice el navegador (Intl.DisplayNames).
import { useMemo, useState } from "react";
import { Check, Languages, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { IDIOMAS_LISTOS, useIdioma } from "@/idioma/contexto";
import { IDIOMA_ORIGINAL } from "@shared/idioma";

const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function nombreEn(enLengua: string, codigo: string): string {
  try {
    const n = new Intl.DisplayNames([enLengua], { type: "language" }).of(codigo === "zh" ? "zh-Hans" : codigo);
    return n ? n.charAt(0).toLocaleUpperCase(enLengua) + n.slice(1) : "";
  } catch {
    return "";
  }
}

/** El botón de idioma para las pantallas sin la barra de arriba (entrar, registrarse, la contraseña, el correo). */
export function SelectorIdiomaEnEsquina() {
  return (
    <div className="fixed right-3 top-3 z-50 rounded-full border bg-background/85 shadow-sm backdrop-blur">
      <SelectorIdioma className="size-11 rounded-full" />
    </div>
  );
}

export function SelectorIdioma({ className = "" }: { className?: string }) {
  const { idioma, cambiar } = useIdioma();
  const [abierto, setAbierto] = useState(false);
  const [busca, setBusca] = useState("");
  const [cambiando, setCambiando] = useState<string | null>(null);

  const lista = useMemo(() => {
    const q = sinTildes(busca.trim());
    return IDIOMAS_LISTOS.map((i) => ({ ...i, local: nombreEn(idioma, i.codigo), es: nombreEn("es", i.codigo) })).filter(
      (i) => !q || [i.nombre, i.local, i.es, i.codigo].some((x) => sinTildes(x).includes(q)),
    );
  }, [busca, idioma]);

  async function elegir(codigo: string) {
    if (codigo === idioma) {
      setAbierto(false);
      return;
    }
    setCambiando(codigo);
    try {
      await cambiar(codigo);
    } finally {
      setCambiando(null);
      setAbierto(false);
      setBusca("");
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className={`relative ${className}`}
        aria-label="Idioma"
        title="Idioma"
        onClick={() => setAbierto(true)}
        data-testid="boton-idioma"
      >
        <Languages className="h-[1.2rem] w-[1.2rem]" />
        {idioma !== IDIOMA_ORIGINAL && (
          <span
            className="absolute -bottom-0.5 -right-0.5 rounded-full bg-primary px-1 text-[9px] font-bold uppercase leading-[14px] text-primary-foreground"
            data-no-traducir
            translate="no"
          >
            {idioma}
          </span>
        )}
      </Button>
      <Dialog open={abierto} onOpenChange={(v) => (setAbierto(v), v || setBusca(""))}>
        <DialogContent className="flex max-h-[85vh] w-[calc(100vw-1.5rem)] max-w-md flex-col gap-3 p-4 sm:p-6" data-testid="lista-idiomas">
          <DialogHeader className="text-left">
            <DialogTitle className="flex items-center gap-2">
              <Languages className="h-5 w-5 text-primary" />
              Idioma
            </DialogTitle>
            <DialogDescription>Elige en qué idioma quieres ver la web. El original es el español.</DialogDescription>
          </DialogHeader>
          {IDIOMAS_LISTOS.length > 8 && (
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar idioma"
                className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                data-testid="buscar-idioma"
              />
            </label>
          )}
          <ul className="-mx-1 grid flex-1 grid-cols-1 gap-1 overflow-y-auto px-1 sm:grid-cols-2" role="listbox" aria-label="Idiomas">
            {lista.map((i) => {
              const elegido = i.codigo === idioma;
              return (
                <li key={i.codigo}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={elegido}
                    onClick={() => elegir(i.codigo)}
                    disabled={cambiando !== null}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      elegido ? "border-primary bg-primary/10" : "border-transparent hover:bg-muted"
                    }`}
                    data-testid={`idioma-${i.codigo}`}
                  >
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[11px] font-bold uppercase ${elegido ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                      data-no-traducir
                      translate="no"
                    >
                      {i.codigo}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium" dir={i.dir} data-no-traducir translate="no">
                        {i.nombre}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        <span data-no-traducir translate="no">{i.local}</span>
                        {i.codigo === IDIOMA_ORIGINAL && <> · original</>}
                      </span>
                    </span>
                    {cambiando === i.codigo ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-hidden />
                    ) : (
                      elegido && <Check className="h-4 w-4 text-primary" aria-hidden />
                    )}
                  </button>
                </li>
              );
            })}
            {!lista.length && <li className="col-span-full py-6 text-center text-sm text-muted-foreground">No hay un idioma con ese nombre.</li>}
          </ul>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>Las lecciones, las prácticas y la Biblia siguen en español por ahora; en algunos idiomas, también los juegos. Lo demás cambia al momento.</p>
            <p>¿No está el tuyo? El navegador también traduce: en Chrome, con los tres puntos y «Traducir»; en el iPhone, con el botón de la barra de la dirección.</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
