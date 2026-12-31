import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Pagina, Portada, Vacio } from "@/components/pagina/pagina";
import "@/components/pagina/equipo.css";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { HouseHeart, Handshake, Shield, BookOpen, Users, CheckCircle, Globe, Heart, Loader2, Send } from "lucide-react";
import { MINISTRY_COUNTRIES } from "@shared/schema";

import { withAccents } from "@shared/labels";
export default function AlianzaPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const submitMutation = useMutation({
    mutationFn: async (data: Record<string, string>) => {
      const res = await fetch("/api/alliance-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(res.status === 429 ? (await res.json()).message : "");
      return res.json();
    },
    onSuccess: () => {
      setSubmitted(true);
      toast({ title: "Solicitud enviada", description: "Nos pondremos en contacto pronto." });
    },
    onError: (e) => {
      toast({ title: "Error", description: e.message || "No se pudo enviar la solicitud.", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    formData.forEach((value, key) => { data[key] = value as string; });
    submitMutation.mutate(data);
  };

  return (
    <Pagina ancho="ancha">
      <Portada icono={Handshake} titulo="Alianza para la Gran Comisión"
        texto="Únete a la red de Avivando el Fuego y accede a herramientas digitales de alto impacto para la capacitación, el discipulado y la evangelización, manteniendo la plena autonomía de tu iglesia local." />

      <div className="pg-dos" data-lado>
        <div className="pg-parte">
          <h2 className="pg-h2"><Handshake aria-hidden="true" /> Beneficios de la alianza</h2>
          <ul className="pg-tarjeta eq-lista">
            {[
              { icon: BookOpen, title: "Cursos core", desc: "Acceso a Evangelismo 1, 2 y 3 con co-certificación (doble logo)" },
              { icon: Shield, title: "Autonomía total", desc: "Control completo sobre tu doctrina, miembros y decisiones internas" },
              { icon: Users, title: "Panel de iglesia", desc: "Dashboard exclusivo para gestionar tu congregación en la plataforma" },
              { icon: Globe, title: "Cursos propios", desc: "Crea y administra cursos exclusivos para los miembros de tu iglesia" },
            ].map((b) => (
              <li key={b.title} className="pg-fila">
                <i aria-hidden="true"><b.icon /></i>
                <span><b>{b.title}</b><small>{b.desc}</small></span>
              </li>
            ))}
          </ul>

          <h2 className="pg-h2"><Shield aria-hidden="true" /> Principios fundamentales</h2>
          <ul className="pg-tarjeta eq-lista">
            {[
              { title: "Propiedad de datos", desc: "Cada iglesia aliada mantiene el control exclusivo sobre los datos de sus miembros." },
              { title: "No interferencia doctrinal", desc: "El Ministerio no interfiere en la doctrina interna de las iglesias aliadas." },
              { title: "Control sobre contenido local", desc: "Total autonomía para crear, gestionar y eliminar sus propios cursos." },
              { title: "Canalización ética", desc: "La conexión de miembros con iglesias siempre requiere consentimiento explícito." },
              { title: "Resolución de conflictos", desc: "El Director actúa como mediador, buscando siempre la unidad y el respeto." },
            ].map((p) => (
              <li key={p.title} className="pg-fila">
                <i aria-hidden="true"><CheckCircle /></i>
                <span><b>{p.title}</b><small>{p.desc}</small></span>
              </li>
            ))}
          </ul>
        </div>

        <section id="solicitud">
          {submitted ? (
            <Vacio icono={Heart} titulo="¡Solicitud recibida!" role="status">
              <p>Gracias por tu interés en unirte a la red de Avivando el Fuego. Un miembro del equipo se pondrá en contacto contigo pronto.</p>
            </Vacio>
          ) : (
            <div className="pg-tarjeta pg-parte">
              <h2 className="pg-h2"><HouseHeart aria-hidden="true" /> Solicitud de alianza</h2>
              <p className="pg-texto">Completa el formulario para iniciar el proceso</p>
                <form onSubmit={handleSubmit} className="pg-campos">
                  <div data-par>
                    <div className="space-y-2">
                      <Label htmlFor="churchName">Nombre de la iglesia *</Label>
                      <Input id="churchName" name="churchName" required placeholder="Ej: Iglesia Roca Eterna" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pastorName">Nombre del pastor *</Label>
                      <Input id="pastorName" name="pastorName" required placeholder="Nombre completo" />
                    </div>
                  </div>
                  <div data-par>
                    <div className="space-y-2">
                      <Label htmlFor="pastorEmail">Correo electrónico *</Label>
                      <Input id="pastorEmail" name="pastorEmail" type="email" required placeholder="pastor@iglesia.com" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pastorPhone">Teléfono</Label>
                      <Input id="pastorPhone" name="pastorPhone" placeholder="+1 234 567 8900" />
                    </div>
                  </div>
                  <div data-par>
                    <div className="space-y-2">
                      <Label htmlFor="city">Ciudad</Label>
                      <Input id="city" name="city" placeholder="Ciudad" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="country">País</Label>
                      <Select name="country">
                        <SelectTrigger id="country"><SelectValue placeholder="Seleccionar país" /></SelectTrigger>
                        <SelectContent>
                          {MINISTRY_COUNTRIES.map(c => (
                            <SelectItem key={c} value={c}>{withAccents(c)}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div data-par>
                    <div className="space-y-2">
                      <Label htmlFor="denomination">Denominación</Label>
                      <Input id="denomination" name="denomination" placeholder="Ej: Pentecostal, Bautista..." />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="congregationSize">Tamaño de congregación</Label>
                      <Select name="congregationSize">
                        <SelectTrigger id="congregationSize"><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1-50">1 - 50 miembros</SelectItem>
                          <SelectItem value="51-100">51 - 100 miembros</SelectItem>
                          <SelectItem value="101-300">101 - 300 miembros</SelectItem>
                          <SelectItem value="301-500">301 - 500 miembros</SelectItem>
                          <SelectItem value="500+">Más de 500 miembros</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website">Sitio web o red social</Label>
                    <Input id="website" name="website" placeholder="https://www.iglesia.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="motivation">¿Por qué quieres unirte a la alianza?</Label>
                    <Textarea id="motivation" name="motivation" rows={4} placeholder="Cuéntanos sobre tu visión y cómo podemos colaborar..." />
                  </div>
                  <button type="submit" className="pg-boton" disabled={submitMutation.isPending}>
                    {submitMutation.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
                    {submitMutation.isPending ? "Enviando..." : "Enviar solicitud de alianza"}
                  </button>
                  <p className="eq-nota">Al enviar esta solicitud aceptas que la información proporcionada será revisada por el equipo directivo del ministerio.</p>
                </form>
            </div>
          )}
        </section>
      </div>
    </Pagina>
  );
}
