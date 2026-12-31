import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, MapPin, Globe, Heart, Loader2, MessageCircleHeart, Send } from "lucide-react";
import { Pagina, Portada } from "@/components/pagina/pagina";
import { enLaApp } from "@/lib/en-la-app";

const contactSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  email: z.string().trim().email("Correo electrónico inválido"),
  subject: z.string().min(1, "Selecciona un asunto"),
  content: z.string().min(10, "El mensaje debe tener al menos 10 caracteres"),
});

type ContactForm = z.infer<typeof contactSchema>;

const infoCards = [
  { icon: MapPin, label: "Sede principal", lines: ["Austin, Texas, USA", "Iglesia Casa del Alfarero"] },
  { icon: Globe, label: "Presencia internacional", lines: ["Venezuela · Perú · USA", "Expansión continua"] },
  { icon: Heart, label: "Cobertura espiritual", lines: ["Pastores Carlo y Trinibeth Chevez", "Misión Perú"] },
];

// /contacto?asunto=oracion deja elegido el asunto (lo usan la bienvenida y la app de la radio).
const ASUNTOS = ["unirse", "oracion", "invitar", "ofrenda", "otro"] as const;

function asuntoDeLaUrl(): string {
  if (typeof window === "undefined") return "";
  const asunto = new URLSearchParams(window.location.search).get("asunto") || "";
  return (ASUNTOS as readonly string[]).includes(asunto) && !(asunto === "ofrenda" && enLaApp()) ? asunto : "";
}

export default function Contacto() {
  const { toast } = useToast();

  const form = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: asuntoDeLaUrl(), content: "" },
  });

  const sendMutation = useMutation({
    mutationFn: async (data: ContactForm) => {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(res.status === 429 ? (await res.json()).message : "");
      return res.json();
    },
    onSuccess: () => form.reset({ name: "", email: "", subject: "", content: "" }),
    onError: (e) => {
      toast({ title: "Error", description: e.message || "No se pudo enviar el mensaje. Intenta de nuevo.", variant: "destructive" });
    },
  });

  function onSubmit(data: ContactForm) {
    sendMutation.mutate(data);
  }

  return (
    <Pagina ancho="ancha">
      <Portada icono={MessageCircleHeart} titulo="Hablemos" testId="text-contact-title"
        texto="Queremos escucharte. Ya sea que desees unirte al ministerio, solicitar oración o invitarnos a tu ciudad." />
      <div className="pg-dos" data-lado>
        <section className="pg-tarjeta order-1 md:order-2" aria-labelledby="contacto-forma">
          <h2 id="contacto-forma" className="pg-h2">Envíanos un mensaje</h2>
          {sendMutation.isSuccess && (
            <p className="pg-aviso mb-4" data-tono="bien" role="status" data-testid="contacto-enviado">
              <CheckCircle2 aria-hidden /> <span><b>Mensaje enviado</b>. <span>Nos pondremos en contacto contigo pronto.</span></span>
            </p>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="pg-campos">
              <div data-par>
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre</FormLabel>
                      <FormControl><Input placeholder="Tu nombre" autoComplete="name" {...field} data-testid="input-name" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Correo electrónico</FormLabel>
                      <FormControl><Input type="email" inputMode="email" autoComplete="email" autoCapitalize="none" placeholder="tu@correo.com" {...field} data-testid="input-email" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Asunto</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-subject"><SelectValue placeholder="Selecciona un asunto" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="unirse">Quiero unirme al ministerio</SelectItem>
                        <SelectItem value="oracion">Solicitud de oración</SelectItem>
                        <SelectItem value="invitar">Invitar a mi ciudad/iglesia</SelectItem>
                        {!enLaApp() && <SelectItem value="ofrenda">Dar una ofrenda o apoyar una misión</SelectItem>}
                        <SelectItem value="otro">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mensaje</FormLabel>
                    <FormControl><Textarea placeholder="Escribe tu mensaje aquí..." className="min-h-36 resize-none" {...field} data-testid="textarea-message" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <button type="submit" className="pg-boton" disabled={sendMutation.isPending} data-testid="button-send-message">
                {sendMutation.isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />} Enviar mensaje
              </button>
            </form>
          </Form>
        </section>
        <section className="pg-tarjeta order-2 md:order-1" aria-label="Dónde estamos">
          <ul className="pg-filas">
            {infoCards.map((c) => (
              <li key={c.label} className="pg-fila">
                <i aria-hidden="true"><c.icon /></i>
                <span><b>{c.label}</b>{c.lines.map((l) => <small key={l}>{l}</small>)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Pagina>
  );
}
