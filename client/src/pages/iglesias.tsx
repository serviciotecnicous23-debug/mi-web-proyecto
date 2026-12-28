// El directorio de las iglesias de cobertura y en respaldo, con su muro de noticias y testimonios. Quien administra,
// además, las agrega, las cambia y las desactiva.
import { useState, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { isAdminRole } from "@/lib/utils";
import { Hueco, NoLlego, Pagina, Portada, Vacio } from "@/components/pagina/pagina";
import { Publicacion } from "@/components/pagina/ig2-muro";
import { Moderar } from "@/components/moderacion/moderar";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { CHURCH_TYPES, MINISTRY_COUNTRIES } from "@shared/schema";
import type { MinistryChurch } from "@shared/schema";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Loader2, Send, Trash2, ImagePlus, X,
  Plus, Pencil, MapPin, Phone, Mail, User,
  Building2, Shield, HandHeart, HouseHeart,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { SocialLinksDisplay, SocialLinksFormFields } from "@/components/SocialLinks";
import { useConfirmar } from "@/components/confirmar";

import { withAccents } from "@shared/labels";
type ChurchPostData = {
  id: number;
  userId: number;
  churchId: number;
  content: string;
  imageUrl: string | null;
  createdAt: string;
  user?: { displayName: string | null; username: string; avatarUrl: string | null };
  church?: { name: string; churchType: string };
};

// ========== CHURCH MANAGEMENT PANEL (Admin) ==========
function ChurchManagementPanel() {
  const { toast } = useToast();
  const { pedir, ventana } = useConfirmar();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editChurch, setEditChurch] = useState<MinistryChurch | null>(null);
  const [formData, setFormData] = useState({
    name: "", churchType: "respaldo", pastor: "", city: "", country: "",
    address: "", phone: "", email: "", description: "",
    facebook: "", instagram: "", youtube: "", tiktok: "", twitter: "", website: "",
  });

  const { data: churches = [], isLoading, isError, refetch } = useQuery<MinistryChurch[]>({
    queryKey: ["/api/ministry-churches"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/ministry-churches", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ministry-churches"] });
      resetForm();
      setShowAddDialog(false);
      toast({ title: "Iglesia creada", description: "La iglesia ha sido registrada exitosamente." });
    },
    onError: () => {
      toast({ title: "Error", description: "No se pudo crear la iglesia.", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<MinistryChurch> }) => {
      await apiRequest("PATCH", `/api/ministry-churches/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ministry-churches"] });
      setEditChurch(null);
      resetForm();
      toast({ title: "Iglesia actualizada", description: "Los datos han sido actualizados." });
    },
    onError: () => {
      toast({ title: "Error", description: "No se pudo actualizar la iglesia.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/ministry-churches/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ministry-churches"] });
      queryClient.invalidateQueries({ queryKey: ["/api/church-posts"] });
      toast({ title: "Iglesia eliminada", description: "La iglesia ha sido eliminada." });
    },
    onError: () => {
      toast({ title: "Error", description: "No se pudo eliminar la iglesia.", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "", churchType: "respaldo", pastor: "", city: "", country: "",
      address: "", phone: "", email: "", description: "",
      facebook: "", instagram: "", youtube: "", tiktok: "", twitter: "", website: "",
    });
  };

  const openEditDialog = (church: MinistryChurch) => {
    setEditChurch(church);
    setFormData({
      name: church.name,
      churchType: church.churchType,
      pastor: church.pastor || "",
      city: church.city || "",
      country: church.country || "",
      address: church.address || "",
      phone: church.phone || "",
      email: church.email || "",
      description: church.description || "",
      facebook: (church as any).facebook || "",
      instagram: (church as any).instagram || "",
      youtube: (church as any).youtube || "",
      tiktok: (church as any).tiktok || "",
      twitter: (church as any).twitter || "",
      website: (church as any).website || "",
    });
  };

  const churchForm = (
    <div className="pg-campos">
      <div data-par>
        <div className="grid gap-1.5">
          <Label htmlFor="ig2-nombre">Nombre de la Iglesia *</Label>
          <Input
            id="ig2-nombre"
            placeholder="Nombre de la iglesia"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="ig2-tipo">Tipo *</Label>
          <Select value={formData.churchType} onValueChange={(v) => setFormData({ ...formData, churchType: v })}>
            <SelectTrigger id="ig2-tipo">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="ig2-lista">
              {Object.entries(CHURCH_TYPES).map(([key, label]) => (
                <SelectItem key={key} value={key}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div data-par>
        <div className="grid gap-1.5">
          <Label htmlFor="ig2-pastor">Pastor</Label>
          <Input
            id="ig2-pastor"
            placeholder="Nombre del pastor"
            value={formData.pastor}
            onChange={(e) => setFormData({ ...formData, pastor: e.target.value })}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="ig2-pais">País</Label>
          <Select value={formData.country} onValueChange={(v) => setFormData({ ...formData, country: v })}>
            <SelectTrigger id="ig2-pais">
              <SelectValue placeholder="Seleccionar país" />
            </SelectTrigger>
            <SelectContent className="ig2-lista">
              {MINISTRY_COUNTRIES.map((c) => (
                <SelectItem key={c} value={c}>{withAccents(c)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div data-par>
        <div className="grid gap-1.5">
          <Label htmlFor="ig2-ciudad">Ciudad</Label>
          <Input
            id="ig2-ciudad"
            placeholder="Ciudad"
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="ig2-direccion">Dirección</Label>
          <Input
            id="ig2-direccion"
            placeholder="Dirección"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
        </div>
      </div>
      <div data-par>
        <div className="grid gap-1.5">
          <Label htmlFor="ig2-telefono">Teléfono</Label>
          <Input
            id="ig2-telefono"
            type="tel"
            placeholder="Teléfono"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="ig2-correo">Email</Label>
          <Input
            id="ig2-correo"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="ig2-descripcion">Descripción</Label>
        <Textarea
          id="ig2-descripcion"
          placeholder="Descripción de la iglesia..."
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
        />
      </div>
      <SocialLinksFormFields
        values={formData}
        onChange={(field, value) => setFormData({ ...formData, [field]: value })}
      />
    </div>
  );

  return (
    <>
      <section className="pg-tarjeta ig2-panel">
        <header>
          <div>
            <h2 className="pg-h2">Gestionar Iglesias</h2>
            <p className="pg-texto">Agregar, editar o desactivar iglesias de cobertura y respaldo</p>
          </div>
          <button type="button" className="pg-suave" onClick={() => { resetForm(); setShowAddDialog(true); }} data-testid="button-add-church">
            <Plus aria-hidden="true" /> Nueva Iglesia
          </button>
        </header>
        {isLoading ? <Hueco cuantos={1} /> : isError ? <NoLlego alIntentar={refetch} /> : churches.length === 0 ? (
          <p className="pg-texto">No hay iglesias registradas.</p>
        ) : (
          <ul>
            {churches.map((church) => (
              <li key={church.id} data-testid={`church-item-${church.id}`}>
                <div>
                  <b translate="no">{church.name}</b>
                  <small>
                    <span>{CHURCH_TYPES[church.churchType as keyof typeof CHURCH_TYPES] || church.churchType}</span>
                  </small>
                  {church.pastor && <small><span>Pastor:</span> <span translate="no">{church.pastor}</span></small>}
                </div>
                <div>
                  <label className="ig2-interruptor">
                    <Switch
                      checked={church.isActive}
                      onCheckedChange={(checked) =>
                        updateMutation.mutate({ id: church.id, data: { isActive: checked } })
                      }
                      disabled={updateMutation.isPending}
                    />
                    <span>{church.isActive ? "Activa" : "Inactiva"}</span>
                  </label>
                  <button type="button" className="ig2-icono" aria-label="Editar" title="Editar" onClick={() => openEditDialog(church)}>
                    <Pencil aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="ig2-icono"
                    aria-label="Borrar la iglesia"
                    title="Borrar la iglesia"
                    onClick={() => pedir({ titulo: `¿Borrar la iglesia «${church.name}»?`, detalle: "No se puede deshacer.", boton: "Borrar la iglesia", accion: () => deleteMutation.mutate(church.id) })}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Add Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="pg-ventana sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Nueva Iglesia</DialogTitle>
            <DialogDescription>Registra una nueva iglesia de cobertura o en respaldo.</DialogDescription>
          </DialogHeader>
          {churchForm}
          <DialogFooter>
            <button type="button" className="pg-suave" onClick={() => setShowAddDialog(false)}>Cancelar</button>
            <button
              type="button"
              className="pg-boton"
              onClick={() => {
                if (formData.name.trim()) {
                  createMutation.mutate({
                    name: formData.name.trim(),
                    churchType: formData.churchType,
                    pastor: formData.pastor.trim() || undefined,
                    city: formData.city.trim() || undefined,
                    country: formData.country || undefined,
                    address: formData.address.trim() || undefined,
                    phone: formData.phone.trim() || undefined,
                    email: formData.email.trim() || undefined,
                    description: formData.description.trim() || undefined,
                    facebook: formData.facebook.trim() || undefined,
                    instagram: formData.instagram.trim() || undefined,
                    youtube: formData.youtube.trim() || undefined,
                    tiktok: formData.tiktok.trim() || undefined,
                    twitter: formData.twitter.trim() || undefined,
                    website: formData.website.trim() || undefined,
                  });
                }
              }}
              disabled={!formData.name.trim() || createMutation.isPending}
            >
              {createMutation.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Crear Iglesia
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editChurch} onOpenChange={(open) => { if (!open) { setEditChurch(null); resetForm(); } }}>
        <DialogContent className="pg-ventana sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Iglesia</DialogTitle>
            <DialogDescription>Modifica los datos de la iglesia.</DialogDescription>
          </DialogHeader>
          {churchForm}
          <DialogFooter>
            <button type="button" className="pg-suave" onClick={() => { setEditChurch(null); resetForm(); }}>Cancelar</button>
            <button
              type="button"
              className="pg-boton"
              onClick={() => {
                if (editChurch && formData.name.trim()) {
                  updateMutation.mutate({
                    id: editChurch.id,
                    data: {
                      name: formData.name.trim(),
                      churchType: formData.churchType,
                      pastor: formData.pastor.trim() || null,
                      city: formData.city.trim() || null,
                      country: formData.country || null,
                      address: formData.address.trim() || null,
                      phone: formData.phone.trim() || null,
                      email: formData.email.trim() || null,
                      description: formData.description.trim() || null,
                      facebook: formData.facebook.trim() || null,
                      instagram: formData.instagram.trim() || null,
                      youtube: formData.youtube.trim() || null,
                      tiktok: formData.tiktok.trim() || null,
                      twitter: formData.twitter.trim() || null,
                      website: formData.website.trim() || null,
                    },
                  });
                }
              }}
              disabled={!formData.name.trim() || updateMutation.isPending}
            >
              {updateMutation.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Guardar
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {ventana}
    </>
  );
}

// ========== CHURCH CARD COMPONENT ==========
function ChurchCard({ church }: { church: MinistryChurch }) {
  const Icono = church.churchType === "cobertura" ? Shield : HandHeart;
  const lugar = [church.city, church.country && withAccents(church.country)].filter(Boolean).join(", ");
  return (
    <article className="pg-tarjeta ig2-iglesia">
      <header>
        <i aria-hidden="true"><Icono /></i>
        <h3 translate="no">{church.name}</h3>
      </header>
      {(church.pastor || lugar || church.address || church.phone || church.email) && (
        <ul className="ig2-datos">
          {church.pastor && <li><User aria-hidden="true" /><span><span>Pastor:</span> <span translate="no">{church.pastor}</span></span></li>}
          {lugar && <li><MapPin aria-hidden="true" /><span>{lugar}</span></li>}
          {church.address && <li><Building2 aria-hidden="true" /><span translate="no">{church.address}</span></li>}
          {church.phone && <li><Phone aria-hidden="true" /><span translate="no">{church.phone}</span></li>}
          {church.email && <li><Mail aria-hidden="true" /><span translate="no">{church.email}</span></li>}
        </ul>
      )}
      {church.description && <p data-no-traducir>{church.description}</p>}
      <div className="ig2-redes"><SocialLinksDisplay data={church as any} /></div>
    </article>
  );
}

// ========== MAIN PAGE ==========
export default function IglesiasPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("cobertura");
  const [postContent, setPostContent] = useState("");
  const [selectedChurchId, setSelectedChurchId] = useState<number | null>(null);
  const [postImageUrl, setPostImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const postImageRef = useRef<HTMLInputElement>(null);
  const isAdmin = isAdminRole(user?.role);
  const { pedir, ventana } = useConfirmar();

  const { data: churches = [], isLoading: loadingChurches, isError: fallaronIglesias, refetch: pedirIglesias } = useQuery<MinistryChurch[]>({
    queryKey: ["/api/ministry-churches"],
  });

  const activeChurches = churches.filter((c) => c.isActive);
  const coberturaChurches = activeChurches.filter((c) => c.churchType === "cobertura");
  const respaldoChurches = activeChurches.filter((c) => c.churchType === "respaldo");
  // las aliadas tienen su pestaña solo si hay alguna (antes no salían en ninguna parte)
  const aliadas = activeChurches.filter((c) => c.churchType !== "cobertura" && c.churchType !== "respaldo");

  const { data: posts = [], isLoading: loadingPosts, isError: fallaronPublicaciones, refetch: pedirPublicaciones } = useQuery<ChurchPostData[]>({
    queryKey: ["/api/church-posts", selectedChurchId],
    queryFn: async () => {
      const url = selectedChurchId ? `/api/church-posts?churchId=${selectedChurchId}` : "/api/church-posts";
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("No se pudo cargar.");
      return res.json();
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: { churchId: number; content: string; imageUrl?: string | null }) => {
      await apiRequest("POST", "/api/church-posts", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/church-posts"] });
      setPostContent("");
      setPostImageUrl(null);
      toast({ title: "Publicación creada" });
    },
    onError: () => {
      toast({ title: "Error", description: "No se pudo crear la publicación.", variant: "destructive" });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/church-posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/church-posts"] });
      toast({ title: "Publicación eliminada" });
    },
  });

  const handleSubmitPost = () => {
    if (!postContent.trim() || !selectedChurchId) return;
    createPostMutation.mutate({
      churchId: selectedChurchId,
      content: postContent.trim(),
      imageUrl: postImageUrl,
    });
  };

  const handlePostImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Error", description: "Solo se permiten imágenes.", variant: "destructive" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Error", description: "La imagen no debe superar 5MB.", variant: "destructive" });
      return;
    }
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/upload/post-image", {
        method: "POST", body: formData, credentials: "include",
      });
      if (!res.ok) throw new Error("Error al subir imagen");
      const data = await res.json();
      setPostImageUrl(data.imageUrl);
    } catch {
      toast({ title: "Error", description: "No se pudo subir la imagen.", variant: "destructive" });
    } finally {
      setUploadingImage(false);
      if (postImageRef.current) postImageRef.current.value = "";
    }
  };

  const renderChurchSection = (churchList: MinistryChurch[], type: string) => {
    if (loadingChurches) return <Hueco />;
    if (fallaronIglesias) return <NoLlego alIntentar={pedirIglesias} />;

    if (churchList.length === 0) {
      return (
        <Vacio icono={HouseHeart} titulo={type === "cobertura" ? "No hay iglesias de cobertura registradas" : "No hay iglesias en respaldo registradas"}>
          <p>
            {isAdmin
              ? "Usa el panel de administración para agregar iglesias."
              : "El administrador puede agregar iglesias a esta sección."}
          </p>
        </Vacio>
      );
    }

    const suyas = posts.filter((p) => churchList.some((c) => c.id === p.churchId));

    return (
      <>
        {/* Churches Grid */}
        <div className="ig2-rejilla">
          {churchList.map((church) => (
            <ChurchCard key={church.id} church={church} />
          ))}
        </div>

        {/* Posts Section — visible to everyone, posting requires auth */}
        <section className="pg-parte mt-2">
          <div>
            <h2 className="pg-h2">Publicaciones</h2>
            <p className="pg-texto">Noticias y testimonios de estas iglesias.</p>
          </div>

          {/* New post form — only for active authenticated users */}
          {user?.isActive && (
            <div className="pg-tarjeta ig2-escribir">
              <Select
                value={selectedChurchId?.toString() || ""}
                onValueChange={(v) => setSelectedChurchId(parseInt(v))}
              >
                <SelectTrigger aria-label="Selecciona una iglesia...">
                  <SelectValue placeholder="Selecciona una iglesia..." />
                </SelectTrigger>
                <SelectContent className="ig2-lista">
                  {churchList.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Textarea
                placeholder="Escribe algo sobre esta iglesia..."
                aria-label="Escribe algo sobre esta iglesia..."
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                rows={3}
              />
              {postImageUrl && (
                <div className="ig2-previa">
                  <img src={postImageUrl} alt="Vista previa" />
                  <button type="button" onClick={() => setPostImageUrl(null)} aria-label="Quitar la imagen" title="Quitar la imagen">
                    <X aria-hidden="true" />
                  </button>
                </div>
              )}
              <div className="ig2-pie">
                <button type="button" className="pg-suave" onClick={() => postImageRef.current?.click()} disabled={uploadingImage} title="Adjuntar imagen">
                  {uploadingImage ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ImagePlus aria-hidden="true" />} Imagen
                </button>
                <input
                  ref={postImageRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePostImageUpload}
                />
                <button type="button" className="pg-boton" onClick={handleSubmitPost} disabled={!postContent.trim() || !selectedChurchId || createPostMutation.isPending}>
                  {createPostMutation.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />} Publicar
                </button>
              </div>
            </div>
          )}

          {/* Posts list — visible to everyone */}
          {loadingPosts ? <Hueco cuantos={1} /> : fallaronPublicaciones ? <NoLlego alIntentar={pedirPublicaciones} /> : suyas.length > 0 && (
            <div className="ig2-muro">
              {suyas.map((post) => (
                <Publicacion
                  key={post.id}
                  nombre={post.user?.displayName || post.user?.username || "?"}
                  avatar={post.user?.avatarUrl}
                  fecha={post.createdAt}
                  detalle={post.church?.name}
                  texto={post.content}
                  imagen={post.imageUrl}
                  borrando={deletePostMutation.isPending}
                  alBorrar={post.userId === user?.id || isAdmin ? () => pedir({ titulo: "¿Borrar esta publicación?", detalle: "No se puede deshacer.", boton: "Borrar la publicación", accion: () => deletePostMutation.mutate(post.id) }) : undefined}
                >
                  {!!user && post.userId !== user.id && <Moderar tipo="iglesia" id={post.id} userId={post.userId} autor={post.user} boton="ig2-mini" />}
                </Publicacion>
              ))}
            </div>
          )}
        </section>
      </>
    );
  };

  const pestana = (valor: string, texto: string, cuantas: number) => (
    <TabsTrigger value={valor}>
      <span>{texto}</span>
      {cuantas > 0 && <span className="ig2-pestana-cuenta">{cuantas}</span>}
    </TabsTrigger>
  );

  return (
    <Pagina>
      <Portada icono={HouseHeart} titulo="Iglesias" texto="Conoce las iglesias de cobertura y las iglesias en respaldo de nuestro ministerio." />

      {isAdmin && <ChurchManagementPanel />}

      {/* al cambiar de pestaña se suelta la iglesia elegida: era de la otra lista */}
      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setSelectedChurchId(null); }}>
        <TabsList>
          {pestana("cobertura", "Cobertura", coberturaChurches.length)}
          {pestana("respaldo", "Respaldo", respaldoChurches.length)}
          {aliadas.length > 0 && pestana("aliada", "Aliadas", aliadas.length)}
        </TabsList>

        <TabsContent value="cobertura" className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3">
          <div className="pg-aviso">
            <Shield aria-hidden="true" />
            <p>Las iglesias que nos brindan cobertura espiritual y pastoral, guiando el ministerio bajo autoridad establecida por Dios.</p>
          </div>
          {renderChurchSection(coberturaChurches, "cobertura")}
        </TabsContent>

        <TabsContent value="respaldo" className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3">
          <div className="pg-aviso">
            <HandHeart aria-hidden="true" />
            <p>Iglesias aliadas que respaldan nuestra labor, trabajando juntos para extender el reino de Dios.</p>
          </div>
          {renderChurchSection(respaldoChurches, "respaldo")}
        </TabsContent>

        {aliadas.length > 0 && (
          <TabsContent value="aliada" className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3">
            {renderChurchSection(aliadas, "aliada")}
          </TabsContent>
        )}
      </Tabs>
      {ventana}
    </Pagina>
  );
}
