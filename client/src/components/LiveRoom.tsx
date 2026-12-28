import { useState, useEffect, useRef } from "react";
import { useConfirmar } from "@/components/confirmar";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Video, VideoOff, Radio, Maximize2, Minimize2,
  PhoneOff, Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import "./pagina/pagina.css";
import "./pagina/sala.css";
import { useLiveRoom, useStartLiveRoom, useStopLiveRoom, useTrackLiveJoin, useTrackLiveLeave } from "@/hooks/use-users";
import { enLaApp, salaDeVideo } from "@/lib/en-la-app";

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
  /** Current user email */
  userEmail?: string;
  /** Label for the start button, e.g. "Iniciar Sala de Oración" */
  startLabel?: string;
  /** Label for the join button */
  joinLabel?: string;
  /** Description shown in the start dialog */
  startDescription?: string;
  /** Compact mode - smaller card */
  compact?: boolean;
}

// Helper: load Jitsi external_api.js script once
function loadJitsiScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).JitsiMeetExternalAPI) {
      resolve();
      return;
    }
    const existing = document.querySelector('script[src*="external_api.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Failed to load Jitsi")));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://meet.jit.si/external_api.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Jitsi script"));
    document.head.appendChild(script);
  });
}

export default function LiveRoom({
  context,
  contextId,
  roomTitle,
  canManage,
  userName,
  userEmail,
  startLabel = "Iniciar Sala en Vivo",
  joinLabel = "Unirse a la Sala en Vivo",
  startDescription = "Se creará una sala de video donde los usuarios podrán conectarse. Todos recibirán una notificación automática.",
  compact = false,
}: LiveRoomProps) {
  const { data: liveState, isLoading } = useLiveRoom(context, contextId);
  const startLive = useStartLiveRoom();
  const stopLive = useStopLiveRoom();
  const trackJoin = useTrackLiveJoin();
  const trackLeave = useTrackLiveLeave();

  const [showStartDialog, setShowStartDialog] = useState(false);
  const [classTitle, setClassTitle] = useState("");
  const [joined, setJoined] = useState(false);
  const [jitsiLoading, setJitsiLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { toast } = useToast();
  const { pedir, ventana } = useConfirmar();
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<any>(null);

  const isLive = liveState?.isLive;
  const roomName = liveState?.roomName;

  // Initialize Jitsi when joined
  useEffect(() => {
    if (!joined || !roomName || !jitsiContainerRef.current) return;
    if (jitsiApiRef.current) return;

    let cancelled = false;
    setJitsiLoading(true);

    loadJitsiScript()
      .then(() => {
        if (cancelled || !jitsiContainerRef.current) return;

        const domain = "meet.jit.si";
        const options = {
          roomName,
          parentNode: jitsiContainerRef.current,
          width: "100%",
          height: compact ? 400 : 500,
          configOverwrite: {
            startWithAudioMuted: !canManage,
            startWithVideoMuted: !canManage,
            prejoinPageEnabled: false,
            disableModeratorIndicator: false,
            enableClosePage: false,
            toolbarButtons: [
              "microphone", "camera", "desktop", "fullscreen",
              "chat", "raisehand", "participants-pane",
              "tileview", "hangup",
              ...(canManage ? ["mute-everyone", "recording"] : []),
            ],
            notifications: [],
            disableDeepLinking: true,
          },
          interfaceConfigOverwrite: {
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            DEFAULT_BACKGROUND: "#1a1a2e",
            TOOLBAR_ALWAYS_VISIBLE: true,
            DISABLE_JOIN_LEAVE_NOTIFICATIONS: false,
            MOBILE_APP_PROMO: false,
            HIDE_INVITE_MORE_HEADER: true,
            SHOW_CHROME_EXTENSION_BANNER: false,
          },
          userInfo: {
            displayName: userName,
            email: userEmail || "",
          },
        };

        // @ts-ignore
        const api = new window.JitsiMeetExternalAPI(domain, options);
        jitsiApiRef.current = api;
        setJitsiLoading(false);

        api.addEventListener("readyToClose", () => {
          if (jitsiApiRef.current) {
            jitsiApiRef.current.dispose();
            jitsiApiRef.current = null;
          }
          setJoined(false);
          // Track leave on Jitsi close
          trackLeave.mutate({ context, contextId: String(contextId) });
        });

        if (canManage) {
          api.addEventListener("participantRoleChanged", (event: any) => {
            if (event.role === "moderator") {
              api.executeCommand("subject", liveState?.title || roomTitle);
            }
          });
        }
      })
      .catch((err) => {
        console.error("Error loading Jitsi:", err);
        setJitsiLoading(false);
        setJoined(false);
        toast({ title: "No se pudo abrir la sala", description: "Revisa tu conexión e inténtalo otra vez.", variant: "destructive" });
      });

    return () => {
      cancelled = true;
    };
  }, [joined, roomName]);

  // Clean up when room stops
  useEffect(() => {
    if (!isLive && jitsiApiRef.current) {
      jitsiApiRef.current.dispose();
      jitsiApiRef.current = null;
      setJoined(false);
      // Track leave when room is stopped externally
      trackLeave.mutate({ context, contextId: String(contextId) });
    }
  }, [isLive]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
        jitsiApiRef.current = null;
      }
    };
  }, []);

  const handleStart = () => {
    startLive.mutate(
      { context, contextId, title: classTitle || roomTitle },
      {
        onSuccess: () => {
          setShowStartDialog(false);
          setClassTitle("");
        },
      }
    );
  };

  const handleStop = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.dispose();
      jitsiApiRef.current = null;
    }
    setJoined(false);
    stopLive.mutate({ context, contextId });
  };

  const handleJoin = () => {
    if (!roomName) return;
    if (enLaApp()) window.open(salaDeVideo(roomName), "_blank");
    else setJoined(true);
    // Track join for monitoring
    trackJoin.mutate({ context, contextId: String(contextId) });
  };

  const handleLeave = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.dispose();
      jitsiApiRef.current = null;
    }
    setJoined(false);
    // Track leave for monitoring
    trackLeave.mutate({ context, contextId: String(contextId) });
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  if (isLoading) return <div className="sv" aria-hidden="true"><div className="sv-espera"><Loader2 className="animate-spin" /></div></div>;

  // Hay una sala abierta
  if (isLive) {
    const startedAt = liveState?.startedAt ? new Date(liveState.startedAt) : null;
    const suTitulo = liveState?.title && liveState.title !== roomTitle ? liveState.title : null;

    return (
      <section className="sv" data-viva="" data-grande={joined && isFullscreen ? "" : undefined} aria-label="Sala en Vivo">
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
          {joined && (
            <button type="button" className="sv-icono" onClick={toggleFullscreen} aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"} title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}>
              {isFullscreen ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
            </button>
          )}
        </header>

        {!joined ? (
          <>
            <button type="button" className="pg-boton" data-todo="" onClick={handleJoin}><Video aria-hidden="true" /><span>{joinLabel}</span></button>
            <small>Se abrirá una sala de video con cámara y micrófono</small>
          </>
        ) : (
          <>
            {jitsiLoading && <div className="sv-espera" role="status"><Loader2 className="animate-spin" aria-hidden="true" /><span>Conectando a la sala de video...</span></div>}
            <div
              ref={jitsiContainerRef}
              data-sala-abierta // (quien solo escucha también está: components/contar-visita.tsx)
              className="sv-video"
              data-compacta={compact ? "" : undefined}
            />
          </>
        )}
        {(joined || canManage) && (
          <div className="sv-pie">
            {joined && <button type="button" className="pg-suave" onClick={handleLeave}><PhoneOff aria-hidden="true" /><span>Salir de la Sala</span></button>}
            {canManage && (
              <button type="button" className="pg-suave" data-tono="mal" disabled={stopLive.isPending}
                onClick={() => pedir({ titulo: "¿Terminar la sala?", detalle: "Se cierra para todos los que están adentro.", boton: "Terminar la sala", accion: handleStop })}>
                {stopLive.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <PhoneOff aria-hidden="true" />}<span>Finalizar Sala</span>
              </button>
            )}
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
            <DialogHeader>
              <DialogTitle>{startLabel}</DialogTitle>
              <DialogDescription>{startDescription}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="roomTitle">Título de la Sala (opcional)</Label>
                <Input id="roomTitle" placeholder={roomTitle} value={classTitle} maxLength={120} onChange={(e) => setClassTitle(e.target.value)} />
              </div>
              <div className="sv-incluye">
                <b>Lo que incluye la sala:</b>
                <ul>
                  <li>Video y audio en tiempo real</li>
                  <li>Chat de texto integrado</li>
                  <li>Compartir pantalla</li>
                  <li>Levantar la mano</li>
                  <li>Sin límite de tiempo</li>
                </ul>
              </div>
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
