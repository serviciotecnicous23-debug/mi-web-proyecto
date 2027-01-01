import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Video, VideoOff, Radio, Users, Clock, PhoneOff, Loader2 } from "lucide-react";
import { Hueco } from "@/components/pagina/pagina";
import { useLiveClassroom, useStartLiveClassroom, useStopLiveClassroom } from "@/hooks/use-users";
import { LoDeLaSala } from "@/components/LiveRoom";
import { salaDeVideo } from "@/lib/en-la-app";

interface LiveClassroomProps {
  courseId: number;
  courseTitle: string;
  canManage: boolean;
  userName: string;
}

export default function LiveClassroom({ courseId, courseTitle, canManage, userName }: LiveClassroomProps) {
  const { data: liveState, isLoading } = useLiveClassroom(courseId);
  const startLive = useStartLiveClassroom();
  const stopLive = useStopLiveClassroom();

  const [showStartDialog, setShowStartDialog] = useState(false);
  const [classTitle, setClassTitle] = useState("");

  const isLive = liveState?.isLive;
  const roomName = liveState?.roomName;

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

  if (isLoading) {
    return <Hueco cuantos={1} />;
  }

  // Live class is active
  if (isLive && roomName) {
    const startedAt = liveState?.startedAt ? new Date(liveState.startedAt) : null;

    return (
      <section className="pg-tarjeta au-vivo">
        <div className="au-vivo-cabeza">
          <span className="pg-chip" data-tono="mal"><Radio aria-hidden /> En vivo</span>
        </div>
        <h2 className="pg-h2" data-no-traducir={liveState?.title ? "" : undefined}>{liveState?.title || "Clase en vivo"}</h2>
        <p className="au-meta">
          <span><Users aria-hidden /> <span>Iniciada por</span> <span translate="no">{liveState?.startedByName}</span></span>
          {startedAt && <span><Clock aria-hidden /> {startedAt.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}</span>}
        </p>
        <a className="pg-boton" data-todo href={salaDeVideo(roomName, { nombre: userName, escucha: !canManage })} target="_blank" rel="noopener noreferrer" data-testid="link-clase-en-vivo">
          <Video aria-hidden /> Unirse a la clase en vivo
        </a>
        <p className="au-ayuda">Se abre en otra pestaña, con cámara y micrófono</p>
        {canManage && (
          <button type="button" className="pg-suave" data-tono="mal" data-todo onClick={() => stopLive.mutate({ courseId })} disabled={stopLive.isPending}>
            {stopLive.isPending ? <Loader2 className="animate-spin" aria-hidden /> : <PhoneOff aria-hidden />} <span>Finalizar clase</span>
          </button>
        )}
      </section>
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
                <LoDeLaSala />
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
