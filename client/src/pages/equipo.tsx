import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { TeamMember } from "@shared/schema";
import { Pagina, Portada, Vacio, NoLlego, Hueco } from "@/components/pagina/pagina";
import "@/components/pagina/equipo.css";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Link } from "wouter";
import { Settings, Pencil, Trash2, Plus, Loader2, Save, Users, Search, Flame } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isAdminRole } from "@/lib/utils";
import { contiene } from "@shared/buscar-texto";

const emptyForm = { name: "", role: "", description: "", verse: "", initials: "", userId: null as number | null };

export default function Equipo() {
  const { user } = useAuth();
  const { toast } = useToast();
  const isAdmin = isAdminRole(user?.role);

  const [managementMode, setManagementMode] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [userSearch, setUserSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const { data: teamMembers, isLoading, isError, refetch } = useQuery<TeamMember[]>({
    queryKey: ["/api/team-members"],
  });

  // Usuarios registrados para vincular (solo admin)
  const { data: registeredUsers = [] } = useQuery<any[]>({
    queryKey: ["/api/admin/users"],
    enabled: isAdmin && dialogOpen,
  });

  const existingUserIds = new Set((teamMembers || []).map((m: any) => m.userId).filter(Boolean));
  const filteredUsers = registeredUsers.filter((u: any) => {
    if (editingMember?.userId === u.id) return true;
    if (existingUserIds.has(u.id)) return false;
    if (!userSearch.trim()) return false;
    return contiene(userSearch, u.displayName, u.username);
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyForm) => {
      await apiRequest("POST", "/api/team-members", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team-members"] });
      setDialogOpen(false);
      setForm(emptyForm);
      toast({ title: "Miembro agregado exitosamente" });
    },
    onError: (error: Error) => {
      toast({ title: "Error al agregar miembro", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof emptyForm }) => {
      await apiRequest("PATCH", `/api/team-members/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team-members"] });
      setDialogOpen(false);
      setEditingMember(null);
      setForm(emptyForm);
      toast({ title: "Miembro actualizado exitosamente" });
    },
    onError: (error: Error) => {
      toast({ title: "Error al actualizar miembro", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/team-members/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team-members"] });
      setDeleteConfirmId(null);
      toast({ title: "Miembro eliminado exitosamente" });
    },
    onError: (error: Error) => {
      toast({ title: "Error al eliminar miembro", description: error.message, variant: "destructive" });
    },
  });

  function openAddDialog() {
    setEditingMember(null);
    setForm(emptyForm);
    setSelectedUser(null);
    setUserSearch("");
    setDialogOpen(true);
  }

  function openEditDialog(member: TeamMember) {
    setEditingMember(member);
    setForm({
      name: member.name,
      role: member.role,
      description: member.description || "",
      verse: member.verse || "",
      initials: member.initials || "",
      userId: (member as any).userId || null,
    });
    setSelectedUser(null);
    setUserSearch("");
    setDialogOpen(true);
  }

  function selectUser(u: any) {
    setSelectedUser(u);
    setForm({
      ...form,
      name: u.displayName || u.username,
      initials: (u.displayName || u.username).slice(0, 2).toUpperCase(),
      userId: u.id,
    });
    setUserSearch("");
  }

  function handleSubmit() {
    if (!form.name.trim() || !form.role.trim()) return;
    if (editingMember) {
      updateMutation.mutate({ id: editingMember.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <Pagina ancho="ancha">
      <Portada icono={Users} testId="text-team-title"
        titulo={<>Rostros <span>del fuego</span></>}
        texto="Un equipo unido por el mismo llamado: encender el avivamiento en cada rincón del mundo." />

      {isAdmin && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className="pg-suave" aria-pressed={managementMode} onClick={() => setManagementMode(!managementMode)} data-testid="button-toggle-management">
            <Settings aria-hidden="true" /> Gestionar equipo
          </button>
          {managementMode && (
            <button type="button" className="pg-suave" onClick={openAddDialog} data-testid="button-add-member">
              <Plus aria-hidden="true" /> Agregar miembro
            </button>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="eq-personas" data-testid="loading-spinner"><Hueco cuantos={3} /></div>
      ) : isError && !teamMembers ? (
        <NoLlego alIntentar={refetch} />
      ) : !teamMembers || teamMembers.length === 0 ? (
        <Vacio icono={Users} titulo="El equipo se conforma" data-testid="empty-state">
          <p>
            {isAdmin
              ? "Activa el modo de gestión para agregar miembros al equipo."
              : "El equipo se está conformando. Vuelve pronto."}
          </p>
        </Vacio>
      ) : (
        <div className="eq-personas">
          {teamMembers.map((member) => {
            const foto = (member as any).user?.avatarUrl;
            return (
              <article key={member.id} className="pg-tarjeta eq-persona" data-testid={`card-leader-${member.id}`}>
                <Avatar className="eq-foto" data-sin-foto={foto ? undefined : ""}>
                  {foto && <AvatarImage src={foto} alt={member.name} />}
                  <AvatarFallback translate="no">{member.initials || member.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="eq-datos">
                  <h2 translate="no">{member.name}</h2>
                  <p className="eq-cargo">{member.role}</p>
                  {member.description && <p>{member.description}</p>}
                  {member.verse && <blockquote data-no-traducir>“{member.verse}”</blockquote>}
                  {managementMode && isAdmin && (
                    <div className="eq-acciones">
                      <button type="button" className="pg-suave" onClick={() => openEditDialog(member)} data-testid={`button-edit-member-${member.id}`} aria-label="Editar miembro">
                        <Pencil aria-hidden="true" />
                      </button>
                      <button type="button" className="pg-suave" data-tono="mal" onClick={() => setDeleteConfirmId(member.id)} data-testid={`button-delete-member-${member.id}`} aria-label="Eliminar">
                        <Trash2 aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="pg-tarjeta pg-cierre eq-cierre">
        <h2 className="pg-h2"><Flame aria-hidden="true" /> <span>¿Sientes <span>el llamado?</span></span></h2>
        <p className="pg-texto">Buscamos obreros apasionados que quieran unirse a esta visión de llevar el fuego del evangelio a las naciones.</p>
        <Link href="/registro" className="pg-boton" data-testid="button-join-team">Ser parte del equipo</Link>
      </section>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="pg-ventana flex flex-col">
          <DialogHeader>
            <DialogTitle>
              {editingMember ? "Editar miembro" : "Agregar miembro"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 overflow-y-auto flex-1 pr-2">
            {isAdmin && !editingMember && (
              <div className="space-y-2">
                <Label>Vincular a usuario registrado (opcional)</Label>
                {selectedUser ? (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border">
                    <Avatar className="h-8 w-8">
                      {selectedUser.avatarUrl && <AvatarImage src={selectedUser.avatarUrl} />}
                      <AvatarFallback className="bg-primary/10 text-primary text-xs">
                        {(selectedUser.displayName || selectedUser.username).slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium" translate="no">{selectedUser.displayName || selectedUser.username}</p>
                      <p className="text-xs text-muted-foreground">@{selectedUser.username}</p>
                    </div>
                    <Button size="icon" variant="ghost" aria-label="Quitar" onClick={() => { setSelectedUser(null); setForm({ ...form, userId: null }); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="eq-buscar relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        className="pl-9"
                        placeholder="Buscar usuario por nombre..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                      />
                    </div>
                    {filteredUsers.length > 0 && (
                      <div className="border rounded-lg max-h-40 overflow-y-auto">
                        {filteredUsers.slice(0, 8).map((u: any) => (
                          <button
                            key={u.id}
                            type="button"
                            className="eq-elegir"
                            onClick={() => selectUser(u)}
                          >
                            <Avatar className="h-8 w-8">
                              {u.avatarUrl && <AvatarImage src={u.avatarUrl} />}
                              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                {(u.displayName || u.username).slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span translate="no">{u.displayName || u.username}<small>@{u.username}</small></span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="member-name">Nombre</Label>
              <Input
                id="member-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nombre completo"
                data-testid="input-member-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="member-role">Rol</Label>
              <Input
                id="member-role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="Ej: Director del Ministerio"
                data-testid="input-member-role"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="member-description">Descripción</Label>
              <Textarea
                id="member-description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Breve descripción del miembro"
                data-testid="input-member-description"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="member-verse">Versículo</Label>
              <Input
                id="member-verse"
                value={form.verse}
                onChange={(e) => setForm({ ...form, verse: e.target.value })}
                placeholder="Ej: 1 Timoteo 4:12"
                data-testid="input-member-verse"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="member-initials">Iniciales</Label>
              <Input
                id="member-initials"
                value={form.initials}
                onChange={(e) => setForm({ ...form, initials: e.target.value })}
                placeholder="Ej: LR"
                maxLength={3}
                data-testid="input-member-initials"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel-member">
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={isSaving || !form.name.trim() || !form.role.trim()} data-testid="button-save-member">
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {editingMember ? "Guardar cambios" : "Agregar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteConfirmId !== null} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent className="pg-ventana">
          <DialogHeader>
            <DialogTitle>Confirmar eliminación</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground py-4">
            ¿Seguro que quieres eliminar este miembro del equipo? Esta acción no se puede deshacer.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)} data-testid="button-cancel-delete">
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirmId && deleteMutation.mutate(deleteConfirmId)}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Pagina>
  );
}
