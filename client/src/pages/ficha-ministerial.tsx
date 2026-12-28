import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Hueco, NoLlego, Pagina, Portada, Vacio } from "@/components/pagina/pagina";
import "@/components/pagina/equipo.css";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { BookOpen, Award, Shield, CheckCircle, Clock, User, UserX, GraduationCap, ChevronRight, Send, Loader2, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BADGE_TYPES } from "@shared/schema";
import { isAdminRole } from "@/lib/utils";
import { Link } from "wouter";

export default function FichaMinisterialPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const userId = window.location.pathname.split("/").pop();
  const targetUserId = userId && !isNaN(Number(userId)) ? Number(userId) : user?.id;

  const { data: profile, isLoading, isError, refetch } = useQuery({
    queryKey: ["/api/teacher-profiles", targetUserId],
    queryFn: async () => {
      const res = await fetch(`/api/teacher-profiles/${targetUserId}`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Error");
      return res.json();
    },
    enabled: !!targetUserId,
  });

  const { data: allProfiles, isLoading: cargandoDirectorio, isError: falloDirectorio, refetch: otraVezDirectorio } = useQuery({
    queryKey: ["/api/teacher-profiles"],
    queryFn: async () => {
      const res = await fetch("/api/teacher-profiles");
      if (!res.ok) throw new Error("Error");
      return res.json();
    },
  });

  const { data: badges } = useQuery({
    queryKey: ["/api/badges", targetUserId],
    queryFn: async () => {
      const res = await fetch(`/api/badges/${targetUserId}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!targetUserId && !!user,
  });

  const isOwn = targetUserId === user?.id;
  const isAdminUser = isAdminRole(user?.role);

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, string>) => {
      const res = await fetch("/api/teacher-profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      // (26-dic-2026) con el mensaje del servidor: antes, si fallaba, no decía nada
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.message || "Revisa tu conexión e inténtalo otra vez.");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/teacher-profiles"] });
      toast({ title: "Ficha creada", description: "Tu ficha ministerial ha sido enviada para revisión." });
    },
    onError: (err: Error) => toast({ title: "No se pudo guardar", description: err.message, variant: "destructive" }),
  });

  const approveMutation = useMutation({
    mutationFn: async (userId: number) => {
      const res = await fetch(`/api/teacher-profiles/${userId}/approve`, { method: "POST" });
      if (!res.ok) throw new Error("Error");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/teacher-profiles"] });
      toast({ title: "Aprobada", description: "La ficha ministerial ha sido aprobada." });
    },
  });

  const [formData, setFormData] = useState({
    theologicalEducation: "",
    ministryExperience: "",
    specializations: "",
    doctrinalStatement: "",
    teachingMaterials: "",
  });

  const puedeCrear = !profile && isOwn && (user?.role === "obrero" || user?.role === "maestro_ministerio" || user?.role === "maestro_iglesia" || isAdminUser);
  // se pidió la ficha de alguien por su dirección y no la hay (o todavía no está aprobada)
  const noEsta = profile === null && !isOwn && !!userId && !isNaN(Number(userId));
  const aprobadas = allProfiles?.filter((p: any) => p.isApproved) ?? [];
  const campo = (clave: keyof typeof formData, etiqueta: string, ejemplo: string, filas: number) => (
    <div className="grid gap-2">
      <Label htmlFor={`ficha-${clave}`}>{etiqueta}</Label>
      <Textarea id={`ficha-${clave}`} value={formData[clave]} onChange={e => setFormData(d => ({ ...d, [clave]: e.target.value }))} placeholder={ejemplo} rows={filas} />
    </div>
  );
  const apartado = (texto: string | null | undefined, titulo: string, Icono: typeof BookOpen) => texto ? (
    <div className="eq-apartado">
      <h3><Icono aria-hidden="true" /> {titulo}</h3>
      <p data-no-traducir>{texto}</p>
    </div>
  ) : null;

  return (
    <Pagina>
      <Portada icono={GraduationCap} titulo="Fichas ministeriales" />

      {isLoading && <Hueco cuantos={1} />}
      {isError && <NoLlego alIntentar={refetch} />}
      {noEsta && <Vacio icono={UserX} titulo="Esa ficha no está disponible." />}

      {/* Si el usuario no tiene ficha y es maestro/admin, mostrar formulario */}
      {!isLoading && !isError && puedeCrear && (
        <section className="pg-tarjeta pg-parte">
          <h2 className="pg-h2">Crear mi ficha ministerial</h2>
          <p className="pg-texto">Completa tu perfil como maestro para ser visible en la plataforma</p>
          <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(formData); }} className="pg-campos">
            {campo("theologicalEducation", "Formación teológica", "Estudios teológicos, seminarios, institutos bíblicos...", 3)}
            {campo("ministryExperience", "Experiencia ministerial", "Años de servicio, iglesias, ministerios en los que ha participado...", 3)}
            {campo("specializations", "Áreas de especialización", "Evangelismo, consejería, liderazgo, misiones...", 2)}
            {campo("doctrinalStatement", "Declaración doctrinal", "Resumen de tus posiciones doctrinales en puntos clave...", 4)}
            {campo("teachingMaterials", "Materiales de enseñanza", "Descripción de los recursos que utilizas para enseñar...", 2)}
            <button type="submit" className="pg-boton" disabled={createMutation.isPending}>
              {createMutation.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
              {createMutation.isPending ? "Enviando..." : "Enviar ficha para revisión"}
            </button>
          </form>
        </section>
      )}

      {/* Detalle de la ficha si existe */}
      {profile && (
        <article className="pg-tarjeta">
          <div className="eq-ficha-cabeza">
            <Avatar className="eq-cara">
              <AvatarImage src={profile.user?.avatarUrl} alt="" />
              <AvatarFallback><User className="h-9 w-9" aria-hidden="true" /></AvatarFallback>
            </Avatar>
            <div>
              <h2 translate="no">{profile.user?.displayName || profile.user?.username}</h2>
              {profile.isApproved
                ? <span className="pg-chip" data-tono="bien"><CheckCircle aria-hidden="true" /> Aprobada</span>
                : <span className="pg-chip" data-tono="ojo"><Clock aria-hidden="true" /> Pendiente</span>}
            </div>
            {isAdminUser && !profile.isApproved && (
              <button type="button" className="pg-boton" data-todo onClick={() => approveMutation.mutate(profile.userId)} disabled={approveMutation.isPending}>
                <CheckCircle aria-hidden="true" /> Aprobar ficha
              </button>
            )}
          </div>
          {apartado(profile.theologicalEducation, "Formación teológica", BookOpen)}
          {apartado(profile.ministryExperience, "Experiencia ministerial", Award)}
          {apartado(profile.specializations, "Especializaciones", Shield)}
          {apartado(profile.doctrinalStatement, "Declaración doctrinal", CheckCircle)}
          {apartado(profile.teachingMaterials, "Materiales de enseñanza", BookOpen)}
        </article>
      )}

      {/* Badges del usuario */}
      {badges && badges.length > 0 && (
        <section className="pg-tarjeta">
          <h2 className="pg-h2"><Award aria-hidden="true" /> Logros ministeriales</h2>
          <div className="eq-etiquetas">
            {badges.map((b: any) => (
              <span key={b.id} className="pg-chip"><Award aria-hidden="true" /> {(BADGE_TYPES as any)[b.badgeType] || b.badgeType}</span>
            ))}
          </div>
        </section>
      )}

      {/* Directorio de Maestros */}
      <section className="pg-parte eq-directorio">
        <h2 className="pg-h2"><Users aria-hidden="true" /> Directorio de maestros</h2>
        {cargandoDirectorio ? <Hueco /> : falloDirectorio && !allProfiles ? <NoLlego alIntentar={otraVezDirectorio} /> : aprobadas.length === 0 ? (
          <Vacio icono={GraduationCap} titulo="No hay fichas ministeriales aprobadas aún." />
        ) : aprobadas.map((p: any) => (
          <div key={p.id} className="pg-tarjeta">
            <Link href={`/ficha-ministerial/${p.userId}`} className="pg-fila" aria-current={profile?.userId === p.userId ? "page" : undefined}>
              <Avatar className="eq-cara">
                <AvatarImage src={p.user?.avatarUrl} alt="" />
                <AvatarFallback><User className="h-6 w-6" aria-hidden="true" /></AvatarFallback>
              </Avatar>
              <span>
                <b translate="no">{p.user?.displayName || p.user?.username}</b>
                {p.specializations && <small data-no-traducir>{p.specializations}</small>}
              </span>
              <ChevronRight aria-hidden="true" />
            </Link>
          </div>
        ))}
      </section>
    </Pagina>
  );
}
