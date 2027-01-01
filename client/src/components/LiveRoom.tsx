import { useEffect, useState } from "react";
import { CerrarConAtras } from "@/components/cerrar-con-atras";
import { useConfirmar } from "@/components/confirmar";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { VideoOff, Radio, PhoneOff, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import "./pagina/pagina.css";
import "./pagina/sala.css";
import { CambiarEnlace, EntrarALaSala, useDondeSeReunen } from "@/components/sala-de-video";
import { useLiveRoom, useSalasResponden, useStartLiveRoom, useStopLiveRoom, useTrackLiveJoin } from "@/hooks/use-users";
import { api, buildUrl } from "@shared/routes";

interface LiveRoomProps {
  /** Context type: "prayer" | "event" | "live" */
  context: string;
  /** ID within the context (e.g., prayer activity id, event id, or "main" for en-vivo) */
  contextId: string | number;
  /** Title shown in the UI */
  roomTitle: string;
  /** Whether the current user can start/stop the room (admin/maestro) */
  canManage: boolean;
  /** Current user display name */
  userName: string;
  /** Label for the start button, e.g. "Iniciar Sala de Oración" */
  startLabel?: string;
  /** Label for the join button */
  joinLabel?: string;
  /** Description shown in the start dialog */
  startDescription?: string;
}

export default function LiveRoom({
  context,
  contextId,
  roomTitle,
  canManage,
  userName,
  startLabel = "Iniciar Sala en Vivo",
  joinLabel = "Unirse a la Sala en Vivo",
  startDescription = "Se creará una sala de video donde los usuarios podrán conectarse. Todos recibirán una notificación automática.",
}: LiveRoomProps) {
  const { data: liveState, isLoading } = useLiveRoom(context, contextId);
  const startLive = useStartLiveRoom();
  const stopLive = useStopLiveRoom();
  const trackJoin = useTrackLiveJoin();

  const [showStartDialog, setShowStartDialog] = useState(false);
  const [classTitle, setClassTitle] = useState("");
  const { pedir, ventana } = useConfirmar();

  const isLive = liveState?.isLive;
  const roomName = liveState?.roomName;
  // también si está abierta y llega sin su nombre, como a una visita: al preguntar, la página se entera de que la sesión terminó
  const responde = useSalasResponden(canManage || (!!isLive && !liveState?.enlace));
  const donde = useDondeSeReunen(responde);
  // si otra persona la abre antes, esta ventana se cierra: así no vuelve a salir sola cuando la terminen
  useEffect(() => { if (isLive) setShowStartDialog(false); }, [isLive]);

  const handleStart = () => {
    const enlace = donde.leer();
    if (enlace === undefined) return;
    startLive.mutate(
      { context, contextId, title: classTitle || roomTitle, enlace },
      {
        onSuccess: () => {
          setShowStartDialog(false);
          setClassTitle("");
          donde.limpiar();
        },
      }
    );
  };

  if (isLoading) return <div className="sv" aria-hidden="true"><div className="sv-espera"><Loader2 className="animate-spin" /></div></div>;

  // Hay una sala abierta
  if (isLive && roomName) {
    const startedAt = liveState?.startedAt ? new Date(liveState.startedAt) : null;
    const suTitulo = liveState?.title && liveState.title !== roomTitle ? liveState.title : null;

    return (
      <section className="sv" data-viva="" aria-label="Sala en Vivo">
        <header>
          <i aria-hidden="true"><Radio /></i>
          <div>
            <b data-no-traducir={suTitulo ? "" : undefined}>{suTitulo ?? roomTitle}</b>
            <p>
              <span className="sv-vivo">EN VIVO</span>
              {liveState?.startedByName && <span>Iniciada por <span translate="no">{liveState.startedByName}</span></span>}
              {startedAt && <time dateTime={startedAt.toISOString()}>{startedAt.toLocaleTimeString("es", { hour: "numeric", minute: "2-digit" })}</time>}
            </p>
          </div>
        </header>
        <EntrarALaSala sala={liveState} responde={responde} dirige={canManage} nombre={userName} texto={joinLabel}
          alEntrar={() => trackJoin.mutate({ context, contextId: String(contextId) })} prueba="link-sala-de-video" />
        {canManage && (
          <div className="sv-pie">
            <CambiarEnlace sala={liveState} responde={responde} url={buildUrl(api.liveRoom.enlace.path, { context, contextId })} clave={[api.liveRoom.get.path, context, contextId]} />
            <button type="button" className="pg-suave" data-tono="mal" disabled={stopLive.isPending}
              onClick={() => pedir({ titulo: "¿Terminar la sala?", detalle: liveState.enlace ? "Deja de verse en la página. Para sacar a todos, termina también tu reunión." : "Deja de verse en la página. Para sacar a todos, termina también la reunión en Jitsi.", boton: "Terminar la sala", accion: () => stopLive.mutate({ context, contextId }) })}>
              {stopLive.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <PhoneOff aria-hidden="true" />}<span>Finalizar Sala</span>
            </button>
          </div>
        )}
        {ventana}
      </section>
    );
  }

  // Nadie la abrió todavía: quien puede, la abre; a los demás se les dice que les avisaremos.
  return (
    <section className="sv" aria-label="Sala en Vivo">
      <header>
        <i aria-hidden="true"><VideoOff /></i>
        <div>
          <b>Sala en Vivo</b>
          <p>{canManage ? <span>No hay sala en vivo activa en este momento</span> : <><span>No hay sala en vivo en este momento.</span> <span>Recibirás una notificación cuando se inicie una sala.</span></>}</p>
        </div>
      </header>
      {canManage && (
        <Dialog open={showStartDialog} onOpenChange={setShowStartDialog}>
          <DialogTrigger asChild>
            <button type="button" className="pg-suave" data-todo=""><Radio aria-hidden="true" /><span>{startLabel}</span></button>
          </DialogTrigger>
          <DialogContent className="pg-ventana">
            <CerrarConAtras alCerrar={() => setShowStartDialog(false)} />
            <DialogHeader>
              <DialogTitle>{startLabel}</DialogTitle>
              <DialogDescription>{startDescription}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="roomTitle">Título de la Sala (opcional)</Label>
                <Input id="roomTitle" placeholder={roomTitle} value={classTitle} maxLength={120} onChange={(e) => setClassTitle(e.target.value)} />
              </div>
              {donde.campos}
            </div>
            <DialogFooter>
              <button type="button" className="pg-suave" onClick={() => setShowStartDialog(false)}>Cancelar</button>
              <button type="button" className="pg-boton" onClick={handleStart} disabled={startLive.isPending}>
                {startLive.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Radio aria-hidden="true" />}<span>Iniciar Ahora</span>
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </section>
  );
}
