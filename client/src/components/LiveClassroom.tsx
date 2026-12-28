import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Video, VideoOff, Radio, Users, Clock, X, Maximize2, Minimize2,
  PhoneOff, Loader2,
} from "lucide-react";
import { Hueco } from "@/components/pagina/pagina";
import { useLiveClassroom, useStartLiveClassroom, useStopLiveClassroom } from "@/hooks/use-users";
import { toast } from "@/hooks/use-toast";
import { enLaApp, salaDeVideo } from "@/lib/en-la-app";

interface LiveClassroomProps {
  courseId: number;
  courseTitle: string;
  canManage: boolean;
  userName: string;
  userEmail?: string;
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

export default function LiveClassroom({ courseId, courseTitle, canManage, userName, userEmail }: LiveClassroomProps) {
  const { data: liveState, isLoading } = useLiveClassroom(courseId);
  const startLive = useStartLiveClassroom();
  const stopLive = useStopLiveClassroom();

  const [showStartDialog, setShowStartDialog] = useState(false);
  const [classTitle, setClassTitle] = useState("");
  const [joined, setJoined] = useState(false);
  const [jitsiLoading, setJitsiLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<any>(null);

  const isLive = liveState?.isLive;
  const roomName = liveState?.roomName;

  // Initialize Jitsi AFTER the container div is rendered (joined=true triggers render, then useEffect fires)
  useEffect(() => {
    if (!joined || !roomName || !jitsiContainerRef.current) return;
    // Don't re-init if already running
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
          height: 500,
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
        });

        // If teacher, set subject
        if (canManage) {
          api.addEventListener("participantRoleChanged", (event: any) => {
            if (event.role === "moderator") {
              api.executeCommand("subject", liveState?.title || `Clase: ${courseTitle}`);
            }
          });
        }
      })
      .catch((err) => {
        console.error("Error loading Jitsi:", err);
        setJitsiLoading(false);
        setJoined(false);
        toast({ title: "No se pudo abrir la sala en vivo", description: "Revisa tu conexión e inténtalo de nuevo.", variant: "destructive" });
      });

    return () => {
      cancelled = true;
    };
  }, [joined, roomName]); // Only re-run when joined or roomName changes

  // Clean up Jitsi when class stops
  useEffect(() => {
    if (!isLive && jitsiApiRef.current) {
      jitsiApiRef.current.dispose();
      jitsiApiRef.current = null;
      setJoined(false);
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

  const handleStartClass = () => {
    startLive.mutate(
      { courseId, title: classTitle || `Clase en Vivo - ${courseTitle}` },
      {
        onSuccess: () => {
          setShowStartDialog(false);
          setClassTitle("");
        },
      }
    );
  };

  const handleStopClass = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.dispose();
      jitsiApiRef.current = null;
    }
    setJoined(false);
    stopLive.mutate({ courseId });
  };

  const handleJoinClass = () => {
    if (!roomName) return;
    if (enLaApp()) return void window.open(salaDeVideo(roomName), "_blank");
    setJoined(true); // This triggers re-render → container appears → useEffect initializes Jitsi
  };

  const handleLeaveClass = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.dispose();
      jitsiApiRef.current = null;
    }
    setJoined(false);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  if (isLoading) {
    return <Hueco cuantos={1} />;
  }

  // Live class is active
  if (isLive) {
    const startedAt = liveState?.startedAt ? new Date(liveState.startedAt) : null;

    return (
      <div className={isFullscreen ? "au-completa" : ""}>
        <section className="pg-tarjeta au-vivo">
          <div className="au-vivo-cabeza">
            <span className="pg-chip" data-tono="mal"><Radio aria-hidden /> En vivo</span>
            {joined && (
              <Button variant="ghost" size="icon" onClick={toggleFullscreen} title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"} aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}>
                {isFullscreen ? <Minimize2 aria-hidden /> : <Maximize2 aria-hidden />}
              </Button>
            )}
          </div>
          <h2 className="pg-h2" data-no-traducir={liveState?.title ? "" : undefined}>{liveState?.title || "Clase en vivo"}</h2>
          <p className="au-meta">
            <span><Users aria-hidden /> <span>Iniciada por</span> <span translate="no">{liveState?.startedByName}</span></span>
            {startedAt && <span><Clock aria-hidden /> {startedAt.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}</span>}
          </p>
          {!joined ? (
            <>
              <button type="button" className="pg-boton" data-todo onClick={handleJoinClass}>
                <Video aria-hidden /> Unirse a la clase en vivo
              </button>
              <p className="au-ayuda">Se abrirá una sala de video con cámara y micrófono</p>
            </>
          ) : (
            <div className="au-sala">
              {jitsiLoading && (
                <p className="au-ayuda au-conectando"><Loader2 className="animate-spin" aria-hidden /> Conectando a la sala de video...</p>
              )}
              <div
                ref={jitsiContainerRef}
                data-sala-abierta // (quien solo escucha también está: components/contar-visita.tsx)
                className={`rounded-lg overflow-hidden ${isFullscreen ? "h-[calc(100svh-200px)]" : "h-[500px]"}`}
              />
              <button type="button" className="pg-suave" data-todo onClick={handleLeaveClass}>
                <PhoneOff aria-hidden /> Salir de la sala
              </button>
            </div>
          )}
          {canManage && (
            <button type="button" className="pg-suave" data-tono="mal" data-todo onClick={handleStopClass} disabled={stopLive.isPending}>
              {stopLive.isPending ? <Loader2 className="animate-spin" aria-hidden /> : <PhoneOff aria-hidden />} <span>Finalizar clase</span>
            </button>
          )}
        </section>
      </div>
    );
  }

  // No live class — show controls for teacher, info for students
  if (canManage) {
    return (
      <section className="pg-tarjeta au-apagada">
        <h2 className="pg-h2"><Video aria-hidden /> Sala en vivo</h2>
        <p>No hay ninguna clase en vivo activa en este momento</p>
        <Dialog open={showStartDialog} onOpenChange={setShowStartDialog}>
          <DialogTrigger asChild>
            <button type="button" className="pg-suave" data-todo>
              <Radio aria-hidden /> Iniciar clase en vivo
            </button>
          </DialogTrigger>
          <DialogContent className="pg-ventana au-ventana">
            <DialogHeader>
              <DialogTitle>Iniciar clase en vivo</DialogTitle>
              <DialogDescription>
                Se creará una sala de video donde los estudiantes inscritos podrán conectarse.
                Los estudiantes recibirán una notificación automática.
              </DialogDescription>
            </DialogHeader>
            <div className="pg-campos">
              <div className="au-campo">
                <Label htmlFor="classTitle">Título de la clase (opcional)</Label>
                <Input
                  id="classTitle"
                  placeholder={`Clase en Vivo - ${courseTitle}`}
                  value={classTitle}
                  onChange={(e) => setClassTitle(e.target.value)}
                />
              </div>
              <div className="au-incluye">
                <p>Lo que incluye la sala:</p>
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
              <Button variant="outline" onClick={() => setShowStartDialog(false)}>Cancelar</Button>
              <Button onClick={handleStartClass} disabled={startLive.isPending}>
                {startLive.isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Radio aria-hidden />}
                <span>Iniciar ahora</span>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </section>
    );
  }

  // Student view — no active class
  return (
    <section className="pg-tarjeta au-apagada">
      <h2 className="pg-h2"><VideoOff aria-hidden /> Sala en vivo</h2>
      <p>No hay clase en vivo en este momento.</p>
      <p>Recibirás una notificación cuando el maestro inicie una clase.</p>
    </section>
  );
}
