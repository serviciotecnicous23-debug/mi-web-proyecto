import { useMemo } from "react";
import { RADIO_OFFICIAL_URL } from "@shared/radio";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight, BookOpen, ChevronDown, Calendar, Check, Clock, Flame, Globe, GraduationCap,
  HandHeart, HandHelping, Headphones, Heart, LogIn, MapPin, Megaphone, MessageCircle, Radio, Sparkles, Tent, UserPlus, Users, Video,
} from "lucide-react";
import { Pagina } from "@/components/pagina/pagina";
import "@/components/pagina/equipo.css";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useAuth } from "@/hooks/use-auth";
import { useAcademiaCerrada } from "@/lib/academia-visible";

// Bienvenida para quien llega al ministerio sin conocerlo, sobre todo desde la radio:
// el botón "Ministerio" de la página de la radio trae ?desde=radio y la app de la radio,
// ?source=radio-app. En un minuto explica quiénes somos, qué hay aquí y cuál es el primer paso.

/** ¿Llegó desde la radio? */
function vieneDeLaRadio(): boolean {
  if (typeof window === "undefined") return false;
  const q = new URLSearchParams(window.location.search);
  if (q.get("desde") === "radio" || q.get("source") === "radio-app") return true;
  try {
    // La página pública de la radio: su enlace propio o la dirección técnica de antes (sslip.io).
    const host = new URL(document.referrer).hostname;
    return host === new URL(RADIO_OFFICIAL_URL).hostname || /(^|\.)sslip\.io$/i.test(host);
  } catch {
    return false;
  }
}

const CIFRAS = [
  { valor: "2017", texto: "Desde" },
  { valor: "3", texto: "Países" },
  { valor: "24/7", texto: "Radio" },
  { valor: "$0", texto: "Todo gratis" },
];

const QUIENES = [
  {
    icon: Flame,
    titulo: "Quiénes somos",
    texto:
      "Un ministerio evangelístico internacional que nació en 2017 en Ciudad Bolívar, Venezuela. Hoy tenemos sede en Austin, Texas, y presencia en Venezuela, Perú y Estados Unidos.",
  },
  {
    icon: Heart,
    titulo: "Lo que nos mueve",
    texto:
      "«Id por todo el mundo y predicad el evangelio a toda criatura» (Marcos 16:15). Queremos que cada persona conozca a Jesucristo y crezca en Él.",
  },
  {
    icon: Globe,
    titulo: "Cómo lo hacemos",
    texto:
      "Evangelismo en calles y comunidades, la radio las 24 horas, cultos en vivo, formación de líderes, obras sociales y misiones.",
  },
];

/** Las áreas del ministerio (hasta el 24-dic estaban en la portada). */
const AREAS = [
  { icon: Megaphone, titulo: "Evangelismo y alcance", texto: "El mensaje de salvación en plazas, hogares y comunidades. El corazón del ministerio desde el primer día." },
  { icon: Radio, titulo: "Medios digitales", texto: "Radio, pódcast, YouTube y redes llevando el evangelio a todo lugar." },
  { icon: HandHelping, titulo: "Obras sociales", texto: "Ayuda humanitaria, jornadas comunitarias y apoyo a los más necesitados." },
  { icon: GraduationCap, titulo: "Formación de líderes", texto: "La academia, el discipulado y la capacitación de obreros fieles." },
  { icon: Tent, titulo: "Retiros y encuentros", texto: "Vigilias, campamentos, congresos y tiempos de avivamiento." },
  { icon: Globe, titulo: "Misiones", texto: "Expansión del ministerio a nuevas naciones y culturas." },
];

const ENCUENTRAS = [
  { href: "/biblioteca", icon: BookOpen, titulo: "Biblia en línea", texto: "Lee en RV1960, NTV, LBLA y RV1909 desde cualquier dispositivo.", conCuenta: false },
  { href: "/en-vivo", icon: Video, titulo: "Cultos en vivo", texto: "Adoración y enseñanza transmitidas cada semana.", conCuenta: false },
  { href: "/contacto?asunto=oracion", icon: HandHeart, titulo: "Pedir oración", texto: "Cuéntanos tu necesidad y oramos contigo.", conCuenta: false },
  { href: "/academia", icon: GraduationCap, titulo: "Academia bíblica", texto: "Cinco niveles y doce especialidades, con lecciones para leer y escuchar, exámenes y certificados. Gratis.", conCuenta: false },
  { href: "/eventos", icon: Calendar, titulo: "Eventos", texto: "Cultos, vigilias, campañas y encuentros del ministerio.", conCuenta: false },
  { href: "/buscar-iglesia", icon: MapPin, titulo: "Una iglesia cerca", texto: "Te ayudamos a encontrar una congregación en tu ciudad.", conCuenta: false },
];

const PREGUNTAS = [
  {
    id: "costo",
    pregunta: "¿Tiene algún costo?",
    respuesta:
      "No. La radio, la Biblia, las clases y la comunidad son gratis. Si algún día deseas apoyar el ministerio puedes hacerlo, pero nunca es una condición.",
  },
  {
    id: "iglesia",
    pregunta: "¿Tengo que dejar mi iglesia?",
    respuesta:
      "No. Trabajamos en alianza con iglesias locales y sin proselitismo. Si ya congregas en una iglesia, te animamos a seguir allí; si todavía no tienes una, te ayudamos a encontrar una cerca de ti.",
  },
  {
    id: "cuenta",
    pregunta: "¿Necesito crear una cuenta?",
    respuesta:
      "Para escuchar la radio, leer la Biblia, ver los cultos en vivo o escribirnos, no. La cuenta (gratis) es para estudiar en la academia, que se abre al instante, y para participar en la comunidad y el Club de lectura, que se abren cuando la Administración la aprueba.",
  },
  {
    id: "oracion",
    pregunta: "¿Cómo pido oración?",
    respuesta:
      "Escríbenos desde Contacto eligiendo «Solicitud de oración»: una persona del ministerio la recibe y ora contigo. Si ya tienes tu cuenta, también puedes publicarla en el muro de oración para que la comunidad ore por ti.",
  },
  {
    id: "donde",
    pregunta: "¿Dónde están?",
    respuesta:
      "Nuestra sede está en Austin, Texas, en la Iglesia Casa del Alfarero. Servimos en Venezuela, Perú y Estados Unidos, y la radio llega a cualquier lugar con internet.",
  },
];

type MiembroEquipo = {
  id: number;
  name: string;
  role: string;
  initials?: string | null;
  avatarUrl?: string | null;
  isActive?: boolean;
  user?: { avatarUrl?: string | null } | null;
};

function Equipo() {
  const { data } = useQuery<MiembroEquipo[]>({ queryKey: ["/api/team-members"] });
  const equipo = (data || []).filter((m) => m.isActive !== false).slice(0, 6);
  if (equipo.length === 0) return null;

  return (
    <section className="pg-parte" aria-labelledby="equipo-titulo">
      <h2 id="equipo-titulo" className="pg-h2"><Users aria-hidden="true" /> <span>Quiénes te <span>reciben</span></span></h2>
      <p className="pg-texto">Pastores, maestros y servidores que acompañan a cada persona que llega.</p>
      <ul className="pg-tarjeta eq-equipo" data-testid="bienvenida-equipo">
        {equipo.map((m) => {
          const foto = m.avatarUrl || m.user?.avatarUrl || undefined;
          const nombre = m.name.trim();
          return (
            <li key={m.id} className="pg-fila">
              <Avatar className="eq-cara">
                {foto && <AvatarImage src={foto} alt="" />}
                <AvatarFallback translate="no">{(m.initials || nombre.slice(0, 2)).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span><b translate="no">{nombre}</b><small>{m.role}</small></span>
            </li>
          );
        })}
      </ul>
      <div className="eq-enlaces">
        <Link href="/equipo" className="pg-enlace">Conoce a todo el equipo <ArrowRight aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

export default function Bienvenida() {
  const desdeRadio = useMemo(vieneDeLaRadio, []);
  const { user } = useAuth();
  const cerrada = useAcademiaCerrada();

  return (
    <Pagina ancho="ancha">
      {/* Aquí llega la gente desde la radio: en la primera pantalla del teléfono, quiénes somos y el botón para registrarse
          en la academia, el único fuerte de la página. */}
      <header className="pg-portada eq-hola">
        <div className="eq-arriba">
          <img src="/icons/simbolo-512.png" alt="Símbolo del ministerio: una llama sobre la Biblia abierta" width={512} height={512} data-testid="bienvenida-simbolo" />
          <span data-testid="bienvenida-origen">
            {desdeRadio ? (
              <>
                <Radio aria-hidden="true" /> Vienes de la radio
              </>
            ) : (
              <>
                <Sparkles aria-hidden="true" /> Bienvenido
              </>
            )}
          </span>
        </div>
        <h1 data-testid="bienvenida-titulo">Bienvenido a la <span>familia</span></h1>
        <p>
          {desdeRadio
            ? "La radio que escuchas es la voz del Ministerio Internacional Avivando el Fuego: una familia cristiana que nació en 2017 en Venezuela y hoy sirve en varios países, llevando el evangelio de Jesucristo con poder, compasión y verdad."
            : "Somos el Ministerio Internacional Avivando el Fuego: una familia cristiana que nació en 2017 en Venezuela y hoy sirve en varios países, llevando el evangelio de Jesucristo con poder, compasión y verdad."}
        </p>
        {!user && !cerrada && <p><b>Crea tu cuenta gratis, inscríbete en un minuto y empieza tu primera lección hoy mismo.</b></p>}
        <div className="eq-botones">
          <Link href={user ? "/academia" : "/registro"} className="pg-boton" data-testid="bienvenida-primer-paso">
            {cerrada && !user ? <UserPlus aria-hidden="true" /> : <GraduationCap aria-hidden="true" />}
            <span>{user ? "Ir a la academia" : cerrada ? "Crear mi cuenta gratis" : "Regístrate en la academia"}</span>
          </Link>
          <Link href="/radio" className="pg-suave" data-testid="bienvenida-radio">
            <Headphones aria-hidden="true" /> <span>{desdeRadio ? "Seguir escuchando" : "Escuchar la radio"}</span>
          </Link>
          {!user && (
            <Link href="/login" className="pg-enlace" data-testid="bienvenida-entrar">
              <LogIn aria-hidden="true" /> <span>Ya tengo cuenta: entrar</span>
            </Link>
          )}
        </div>
      </header>

      <dl className="pg-tarjeta eq-cifras">
        {CIFRAS.map((c) => (
          <div key={c.texto}>
            <dt className="sr-only">{c.texto}</dt>
            <dd><b>{c.valor}</b></dd>
            <dd aria-hidden="true"><span>{c.texto}</span></dd>
          </div>
        ))}
      </dl>

      <section className="pg-parte" aria-labelledby="minuto-titulo">
        <span className="pg-chip justify-self-start">En un minuto</span>
        <h2 id="minuto-titulo" className="pg-h2"><Flame aria-hidden="true" /> <span>Esto es <span>Avivando el Fuego</span></span></h2>
        <div className="pg-tres">
          {QUIENES.map((q) => (
            <article key={q.titulo} className="pg-tarjeta">
              <h3 className="pg-h2"><q.icon aria-hidden="true" /> {q.titulo}</h3>
              <p>{q.texto}</p>
            </article>
          ))}
        </div>

        <h3 className="eq-sub">En qué servimos</h3>
        <div className="pg-tarjeta eq-plegables" data-testid="bienvenida-areas">
          {AREAS.map((a) => (
            <details key={a.titulo}>
              <summary><a.icon aria-hidden="true" /><span>{a.titulo}</span><ChevronDown aria-hidden="true" /></summary>
              <p>{a.texto}</p>
            </details>
          ))}
        </div>

        <ul className="pg-tarjeta eq-lista pg-filas">
          <li className="pg-fila">
            <i aria-hidden="true"><MapPin /></i>
            <span><b>Sede principal</b><small>Iglesia Casa del Alfarero · Austin, Texas</small></span>
          </li>
          <li className="pg-fila">
            <i aria-hidden="true"><Heart /></i>
            <span><b>Cobertura espiritual</b><small>Pastores Carlo y Trinibeth Chevez · Misión Perú</small></span>
          </li>
        </ul>

        <div className="eq-enlaces">
          <Link href="/historia" className="pg-enlace">Nuestra historia <ArrowRight aria-hidden="true" /></Link>
          <Link href="/regiones" className="pg-enlace">Dónde estamos <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="pg-parte" aria-labelledby="encuentras-titulo">
        <span className="pg-chip justify-self-start">Para ti</span>
        <h2 id="encuentras-titulo" className="pg-h2"><Sparkles aria-hidden="true" /> <span>Lo que encuentras <span>aquí</span></span></h2>
        <p className="pg-texto">Casi todo se puede usar sin crear una cuenta.</p>
        <ul className="pg-tarjeta eq-lista pg-filas" data-testid="bienvenida-encuentras">
          {ENCUENTRAS.map((e) => (
            <li key={e.href}>
              <Link href={e.href} className="pg-fila">
                <i aria-hidden="true"><e.icon /></i>
                <span>
                  <b>{e.titulo}</b>
                  <small>{e.texto}</small>
                  <span className="pg-chip" data-tono={e.conCuenta ? undefined : "bien"}>
                    {e.conCuenta ? <UserPlus aria-hidden="true" /> : <Check aria-hidden="true" />}
                    {e.conCuenta ? "Con tu cuenta gratis" : "Sin crear cuenta"}
                  </span>
                </span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="primer-paso" className="pg-parte scroll-mt-20" aria-labelledby="paso-titulo">
        <span className="pg-chip justify-self-start">Empieza hoy</span>
        <h2 id="paso-titulo" className="pg-h2"><Clock aria-hidden="true" /> <span>Tu primer <span>paso</span></span></h2>
        <ol className="eq-pasos" data-testid="bienvenida-pasos">
          <li className="pg-tarjeta">
            {user ? (
              <>
                <h3><i aria-hidden="true">1</i> Ya tienes tu cuenta</h3>
                <p>
                  {user.isActive
                    ? "Tus clases, tu lectura de la Biblia y lo que viene en el ministerio te esperan en Hoy."
                    : "Ya puedes estudiar en la academia. Lo demás se abre cuando la Administración apruebe tu cuenta."}
                </p>
                <Link href="/" className="pg-suave" data-testid="bienvenida-ir-hoy"><Clock aria-hidden="true" /> Ir a Hoy</Link>
              </>
            ) : (
              <>
                <h3><i aria-hidden="true">1</i> Regístrate en la academia</h3>
                <p>Crea tu cuenta gratis, inscríbete en un minuto y empieza tu primera lección hoy mismo.</p>
                <Link href="/registro" className="pg-suave" data-testid="bienvenida-registro"><UserPlus aria-hidden="true" /> Registrarme</Link>
              </>
            )}
          </li>
          <li className="pg-tarjeta">
            <h3><i aria-hidden="true">2</i> Sigue escuchando</h3>
            <p>La radio está al aire las 24 horas con adoración, alabanza y prédicas. Gratis y sin cuenta.</p>
            <Link href="/radio" className="pg-suave"><Radio aria-hidden="true" /> Escuchar la radio</Link>
          </li>
          <li className="pg-tarjeta">
            <h3><i aria-hidden="true">3</i> Escríbenos</h3>
            <p>¿Necesitas oración, consejo o quieres visitar una iglesia? Una persona del ministerio te responderá.</p>
            <Link href="/contacto" className="pg-suave"><MessageCircle aria-hidden="true" /> Escribirnos</Link>
          </li>
        </ol>
      </section>

      <Equipo />

      <section className="pg-parte" aria-labelledby="preguntas-titulo">
        <span className="pg-chip justify-self-start">Preguntas frecuentes</span>
        <h2 id="preguntas-titulo" className="pg-h2"><MessageCircle aria-hidden="true" /> <span>Lo que muchos <span>preguntan</span></span></h2>
        <Accordion type="single" collapsible className="pg-tarjeta eq-preguntas" data-testid="bienvenida-preguntas">
          {PREGUNTAS.map((p) => (
            <AccordionItem key={p.id} value={p.id} className="last:border-b-0">
              <AccordionTrigger>{p.pregunta}</AccordionTrigger>
              <AccordionContent>{p.respuesta}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <figure className="pg-tarjeta pg-cierre eq-cierre">
        <h2 className="pg-h2"><span>Aquí hay un <span>lugar para ti</span></span></h2>
        <p className="pg-texto">
          La radio te acompaña cada día. En el ministerio puedes aprender la Palabra, orar con otros y dar el
          siguiente paso en tu fe.
        </p>
        <blockquote className="pg-frase">"Venid a mí todos los que estáis trabajados y cargados, y yo os haré descansar."</blockquote>
        <figcaption>Mateo 11:28</figcaption>
        <div className="eq-juntos">
          {user ? (
            <Link href="/" className="pg-suave" data-testid="bienvenida-cierre-hoy"><Clock aria-hidden="true" /> Ir a Hoy</Link>
          ) : (
            <Link href="/registro" className="pg-suave" data-testid="bienvenida-cierre-registro"><UserPlus aria-hidden="true" /> Crear mi cuenta gratis</Link>
          )}
          <Link href="/radio" className="pg-suave"><Headphones aria-hidden="true" /> Volver a la radio</Link>
        </div>
      </figure>
    </Pagina>
  );
}
