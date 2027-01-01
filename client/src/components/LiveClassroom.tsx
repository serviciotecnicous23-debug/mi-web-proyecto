import { useEffect, useState } from "react";
import { CerrarConAtras } from "@/components/cerrar-con-atras";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Video, VideoOff, Radio, Users, Clock, PhoneOff, Loader2 } from "lucide-react";
import { Hueco } from "@/components/pagina/pagina";
import { CambiarEnlace, EntrarALaSala, useDondeSeReunen } from "@/components/sala-de-video";
import { useLiveClassroom, useSalasResponden, useStartLiveClassroom, useStopLiveClassroom } from "@/hooks/use-users";
import { api, buildUrl } from "@shared/routes";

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
  const responde = useSalasResponden(canManage || (!!roomName && !liveState?.enlace));
  const donde = useDondeSeReunen(responde);
  // si otra persona la abre antes, esta ventana se cierra: así no vuelve a salir sola cuando la terminen
  useEffect(() => { if (isLive) setShowStartDialog(false); }, [isLive]);

  const handleStartClass = () => {
    const enlace = donde.leer();
    if (enlace === undefined) return;
    startLive.mutate(
      { courseId, title: classTitle || `Clase en Vivo - ${courseTitle}`, enlace },
      {
        onSuccess: () => {
          setShowStartDialog(false);
          setClassTitle("");
          donde.limpiar();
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
        <EntrarALaSala sala={liveState} responde={responde} dirige={canManage} nombre={userName} texto="Unirse a la clase en vivo" prueba="link-clase-en-vivo" />
        {canManage && (
          <div className="sv-pie">
            <CambiarEnlace sala={liveState} responde={responde} url={buildUrl(api.liveClassroom.enlace.path, { courseId })} clave={[api.liveClassroom.get.path, courseId]} />
            <button type="button" className="pg-suave" data-tono="mal" onClick={() => stopLive.mutate({ courseId })} disabled={stopLive.isPending}>
              {stopLive.isPending ? <Loader2 className="animate-spin" aria-hidden /> : <PhoneOff aria-hidden />} <span>Finalizar clase</span>
            </button>
          </div>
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
            <CerrarConAtras alCerrar={() => setShowStartDialog(false)} />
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
              {donde.campos}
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
