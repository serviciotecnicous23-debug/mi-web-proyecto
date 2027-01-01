// Lo que comparten las salas de video (LiveRoom, LiveClassroom y comunidad/cita.tsx): escoger dónde se reúnen, el botón para
// entrar y cambiar el enlace de una sala ya abierta. Los estilos van en pagina/sala.css (prefijo sv-).
import { useId, useRef, useState } from "react";
import type { QueryKey } from "@tanstack/react-query";
import { Check, CircleAlert, Link2, Loader2, Video } from "lucide-react";
import { CerrarConAtras } from "@/components/cerrar-con-atras";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useCambiarEnlace } from "@/hooks/use-users";
import { plataformaDelEnlace } from "@/lib/compartir-y-calendario";
import { salaDeVideo } from "@/lib/en-la-app";
import { ENLACE_NO_SIRVE, enlaceDeReunion, type SalaEnVivo } from "@shared/salas-video";
import "./pagina/pagina.css";
import "./pagina/sala.css";

const NO_RESPONDEN = "Las salas de video gratis no responden ahora. Pega tu enlace de Zoom, Meet o WhatsApp y todos entran por ahí.";

/**
 * «¿Dónde se reúnen?»: la sala de la página o un enlace propio. `campos` va en la ventana que abre la sala o que cambia el
 * enlace de una abierta (`actual`); `leer()` da lo escogido: el enlace, null si es la sala de la página, o nada si el enlace
 * no sirve (y lo dice en el campo).
 */
export function useDondeSeReunen(responde: boolean, actual?: string) {
  const id = useId();
  const caja = useRef<HTMLTextAreaElement>(null);
  // null: todavía no escogió. Con el servicio caído, su propio enlace ya viene puesto.
  const [suyo, setSuyo] = useState<boolean | null>(actual === undefined ? null : true);
  const [texto, setTexto] = useState(actual ?? "");
  const [falla, setFalla] = useState(false);
  const propio = suyo ?? !responde;

  const leer = (): string | null | undefined => {
    if (!propio) return null;
    const enlace = enlaceDeReunion(texto);
    if (enlace) return enlace;
    setFalla(true);
    caja.current?.focus();
    // en un teléfono bajito, lo que dice el campo quedaba debajo de los botones de la ventana de lado
    caja.current?.scrollIntoView({ block: "center" });
  };
  const limpiar = () => {
    setSuyo(null);
    setTexto("");
    setFalla(false);
  };

  const campos = (
    <fieldset className="sv-donde" aria-describedby={responde ? undefined : `${id}-aviso`}>
      <legend>¿Dónde se reúnen?</legend>
      <div role="status">{!responde && <p id={`${id}-aviso`} className="pg-aviso" data-tono="ojo"><CircleAlert aria-hidden="true" /><span>{NO_RESPONDEN}</span></p>}</div>
      <label className="pg-opcion">
        <input type="radio" name={id} checked={!propio} onChange={() => setSuyo(false)} data-testid="donde-pagina" />
        <span><b>La sala de la página</b> <span>Gratis: video, chat, compartir pantalla y levantar la mano</span></span>
      </label>
      <label className="pg-opcion">
        <input type="radio" name={id} checked={propio} onChange={() => setSuyo(true)} data-testid="donde-propio" />
        <span><b>Mi propio enlace</b> <span>Zoom, Google Meet, Teams, WhatsApp, YouTube…</span></span>
      </label>
      {propio ? (
        <>
          <label htmlFor={`${id}-enlace`}>Tu enlace</label>
          {/* de varias líneas: así, si pegan la invitación entera, el enlace no queda unido a la línea que sigue */}
          <textarea
            ref={caja} id={`${id}-enlace`} rows={2} value={texto} placeholder="https://…" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false}
            onFocus={() => setSuyo(true)} onChange={(e) => { setTexto(e.target.value); setFalla(false); }}
            aria-invalid={falla || undefined} aria-describedby={`${id}-ayuda`} data-testid="input-enlace-propio"
          />
          <small id={`${id}-ayuda`} data-mal={falla || undefined}>{falla ? ENLACE_NO_SIRVE : "Pégalo completo. Todos entran por ahí con el botón de siempre."}</small>
        </>
      ) : (
        <small>Se abre en su propia pestaña. A quien la inicia, Jitsi le pide entrar con su cuenta de Google; los demás entran sin cuenta. Si pasa de hora y media puede cerrarse: se vuelve a entrar con el mismo botón.</small>
      )}
    </fieldset>
  );
  return { campos, leer, limpiar };
}

/** El botón para entrar: por el enlace de quien dirige o por la sala de la página, que avisa si no responde ahora. */
export function EntrarALaSala({ sala, responde, dirige, nombre, texto, alEntrar, prueba }: {
  sala: SalaEnVivo;
  responde: boolean;
  dirige: boolean;
  nombre: string;
  /** Lo que dice el botón si no se sabe de qué plataforma es el enlace. */
  texto: string;
  alEntrar?: () => void;
  prueba: string;
}) {
  const plataforma = plataformaDelEnlace(sala.enlace);
  const caida = !sala.enlace && !responde;
  return (
    <div className="sv-entrar">
      <div role="status">
        {caida && (
          <p className="pg-aviso" data-tono="ojo" data-testid="sala-no-responde">
            <CircleAlert aria-hidden="true" /><span>{dirige ? NO_RESPONDEN : "La sala no responde ahora. Quien dirige puede cambiar el enlace: cuando lo haga, entras con este mismo botón."}</span>
          </p>
        )}
      </div>
      <a className={caida ? "pg-suave" : "pg-boton"} data-todo="" href={sala.enlace ?? salaDeVideo(sala.roomName, { nombre, escucha: !dirige })} target="_blank" rel="noopener noreferrer" onClick={alEntrar} data-testid={prueba}>
        <Video aria-hidden="true" /><span>{plataforma ? `Entrar por ${plataforma}` : texto}</span>
      </a>
      <small>{sala.enlace ? "Se abre en otra pestaña" : "Se abre en otra pestaña, con cámara y micrófono"}</small>
    </div>
  );
}

type Cual = { sala: SalaEnVivo; responde: boolean; /** La ruta que lo cambia y la consulta que muestra la sala. */ url: string; clave: QueryKey };

/** Para quien dirige: cambiar el enlace de una sala abierta, o volver a la de la página. */
export function CambiarEnlace(cual: Cual) {
  const [abierta, setAbierta] = useState(false);
  return (
    <Dialog open={abierta} onOpenChange={setAbierta}>
      <DialogTrigger asChild>
        <button type="button" className={cual.sala.enlace || cual.responde ? "pg-suave" : "pg-boton"} data-testid="button-cambiar-enlace"><Link2 aria-hidden="true" /><span>Cambiar el enlace</span></button>
      </DialogTrigger>
      <DialogContent className="pg-ventana"><Cambiar {...cual} alTerminar={() => setAbierta(false)} /></DialogContent>
    </Dialog>
  );
}

function Cambiar({ sala, responde, url, clave, alTerminar }: Cual & { alTerminar: () => void }) {
  const donde = useDondeSeReunen(responde, sala.enlace ?? "");
  const cambiar = useCambiarEnlace(url, clave);
  const guardar = () => {
    const enlace = donde.leer();
    if (enlace !== undefined) cambiar.mutate(enlace, { onSuccess: alTerminar });
  };
  return (
    <>
      <CerrarConAtras alCerrar={alTerminar} />
      <DialogHeader>
        <DialogTitle>Cambiar el enlace</DialogTitle>
        <DialogDescription>La sala sigue abierta y no se vuelve a avisar a nadie.</DialogDescription>
      </DialogHeader>
      {donde.campos}
      <DialogFooter>
        <button type="button" className="pg-suave" onClick={alTerminar}>Cancelar</button>
        <button type="button" className="pg-boton" onClick={guardar} disabled={cambiar.isPending} data-testid="button-guardar-enlace">
          {cambiar.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />}<span>Guardar</span>
        </button>
      </DialogFooter>
    </>
  );
}
