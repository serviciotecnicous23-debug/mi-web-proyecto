// La portada para quien llega sin cuenta por el enlace de inicio (24-dic-2026, pedido de Luis: «que sea fácil ingresar o
// crear un usuario, ver información básica y esencial, y como lo que se está promocionando es la academia, que vea algo
// como regístrate para participar en la academia»). /registro ya lleva a inscribirse, paso a paso (lib/login-redirect.ts). En la primera pantalla del teléfono: quiénes somos en una línea, la
// academia y el botón para registrarse. Después, qué hay aquí y quiénes somos, sin alargarse: lo demás vive en Conócenos.
import { Link } from "wouter";
import { ArrowRight, BookOpen, Check, Gamepad2, GraduationCap, HandHeart, Handshake, Headphones, IdCard, LogIn, MapPinned, MonitorPlay, Radio, Users } from "lucide-react";
import { FranjaApp } from "@/components/app-movil/descarga";
import { FlameLogoSVG } from "@/components/FlameLogoSVG";
import { RadioInstallActions } from "@/components/RadioInstallActions";
import { useTexto } from "@/hooks/use-textos-web";
import { useAcademiaCerrada } from "@/lib/academia-visible";
import { RADIO_OFFICIAL_URL } from "@shared/radio";
import type { TodayAgendaItem } from "@/components/home/MemberToday";
import { Actividades, Renglon } from "@/components/home/piezas";
import "@/components/academia/recorrido.css";
import "./portada-visita.css";

const PASOS = [
  { titulo: "Crea tu cuenta", texto: "En un minuto" },
  { titulo: "Inscríbete", texto: "Queda aprobada al instante" },
  { titulo: "Empieza a estudiar", texto: "Se abre tu primera lección" },
];

function TarjetaAcademia() {
  return (
    <section className="pv-academia" aria-labelledby="pv-academia-titulo" data-testid="portada-academia">
      <img src="/academia/portada/v1/entrada.webp" alt="Priscila, Bernabé y el león te dan la bienvenida a la academia" width={860} height={440} className="pv-academia__foto" fetchPriority="high" />
      <div className="pv-academia__cuerpo">
        <p className="pv-academia__sello"><GraduationCap aria-hidden /> <span>Inscripciones abiertas</span> <span aria-hidden>·</span> <span>Es gratis</span></p>
        <h2 id="pv-academia-titulo">Estudia la Biblia en la Academia Avivando el Fuego</h2>
        <p className="pv-academia__texto">Lecciones para leer o escuchar, prácticas, exámenes y certificados. A tu ritmo, desde tu teléfono.</p>
        <Link href="/registro" className="boton-dorado mt-3.5" data-testid="portada-registro-academia">
          <span>Regístrate para participar en la academia</span> <ArrowRight aria-hidden />
        </Link>
        <Link href="/login" className="pv-entrar" data-testid="portada-entrar">
          <LogIn aria-hidden /> <span>Ya tengo cuenta: entrar</span>
        </Link>
        <ol className="pv-pasos">
          {PASOS.map((p, i) => (
            <li key={p.titulo}>
              <span className="pv-pasos__n" aria-hidden>{i + 1}</span>
              <span><b>{p.titulo}</b><small>{p.texto}</small></span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Con la academia cerrada, la portada invita a crear la cuenta de la web. */
function TarjetaCuenta() {
  return (
    <section className="pv-academia" aria-labelledby="pv-cuenta-titulo" data-testid="portada-cuenta">
      <div className="pv-academia__cuerpo">
        <h2 id="pv-cuenta-titulo">Sé parte de Avivando el Fuego</h2>
        <p className="pv-academia__texto">Crea tu cuenta gratis para estudiar, leer la Biblia con otros y participar en la comunidad.</p>
        <Link href="/registro" className="boton-dorado mt-3.5" data-testid="portada-registro"><span>Crear mi cuenta gratis</span> <ArrowRight aria-hidden /></Link>
        <Link href="/login" className="pv-entrar" data-testid="portada-entrar"><LogIn aria-hidden /> <span>Ya tengo cuenta: entrar</span></Link>
      </div>
    </section>
  );
}

/** El color de cada parte es el que tiene en «Más» (lib/secciones.ts): morado, formación; verde, el ministerio; naranja, lo demás. */
const AQUI = [
  { href: "/academia", icono: GraduationCap, titulo: "Academia", texto: "Cinco niveles y doce especialidades", tono: "formacion" },
  { href: "/radio", icono: Radio, titulo: "Radio", texto: "Adoración y prédicas, las 24 horas" },
  { href: "/biblioteca", icono: BookOpen, titulo: "Biblia", texto: "Léela completa en varias versiones", tono: "formacion" },
  { href: "/contacto?asunto=oracion", icono: HandHeart, titulo: "Oración", texto: "Cuéntanos y oramos contigo" },
  { href: "/en-vivo", icono: MonitorPlay, titulo: "En vivo", texto: "Los cultos, cada semana", tono: "ministerio" },
  { href: "/juegos", icono: Gamepad2, titulo: "Juegos", texto: "Aprende la Biblia jugando" },
];

const NUMEROS = [
  { valor: "2017", texto: "Sirviendo desde" },
  { valor: "3", texto: "Países alcanzados" },
  { valor: "10+", texto: "Iglesias aliadas" },
];

export function PortadaVisita({ agenda }: { agenda: TodayAgendaItem[] }) {
  const cerrada = useAcademiaCerrada();
  const quienes = useTexto("home_hero");
  const verso = useTexto("home_verso");
  return (
    <div className="pv">
      <section className="pv-entrada section-aurora">
        <div className="pv-marco pv-entrada__rejilla">
          <div className="pv-marca">
            <div className="pv-marca__nombre">
              <span className="pv-marca__llama"><FlameLogoSVG className="w-full h-full" animate /></span>
              <h1 data-testid="text-title" translate="no"><small>Ministerio</small> Avivando <span>el Fuego</span></h1>
            </div>
            <p className="pv-marca__texto">{quienes.texto}</p>
            <div className="pv-secundarios">
              <Link href="/radio" className="pv-secundario" data-testid="button-hero-radio"><Headphones aria-hidden /> <span>Escuchar la radio</span></Link>
              <Link href="/bienvenida" className="pv-secundario" data-testid="link-hero-bienvenida"><Users aria-hidden /> <span>Conoce el ministerio</span></Link>
            </div>
            <blockquote className="pv-verso">
              <span>{verso.texto}</span>
              {verso.titulo && <cite>{verso.titulo}</cite>}
            </blockquote>
          </div>
          {cerrada ? <TarjetaCuenta /> : <TarjetaAcademia />}
        </div>
      </section>

      <section className="pv-bloque" aria-labelledby="pv-aqui">
        <div className="pv-marco">
          <h2 id="pv-aqui" className="pv-titulo">Lo que encuentras aquí</h2>
          <ul className="pv-aqui" data-testid="portada-aqui">
            {AQUI.map((a) => (
              <li key={a.href}>
                <Link href={a.href} data-tono={a.tono}>
                  <i aria-hidden="true"><a.icono /></i>
                  <b>{a.titulo}</b>
                  <small>{a.texto}</small>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="pv-marco"><FranjaApp /></div>

      <section className="pv-bloque" aria-labelledby="pv-agenda">
        <div className="pv-marco pv-dos">
          <div className="hy-tarjeta" data-testid="panel-agenda">
            <div className="hy-titulo"><h2 id="pv-agenda">Próximas actividades</h2><Link href="/calendario" data-testid="button-agenda-calendario">Calendario</Link></div>
            <Actividades agenda={agenda} />
          </div>
          <div className="hy-tarjeta">
            <div className="hy-titulo"><h2>Avivando el Fuego Radio</h2></div>
            <p className="pv-texto">Adoración, alabanza y prédicas las 24 horas, con señal propia. Puedes tenerla como aplicación en tu teléfono.</p>
            <Link href="/radio" className="pv-suave" data-testid="button-home-radio"><Headphones aria-hidden /> <span>Escuchar la radio</span></Link>
            <div className="pv-radio"><RadioInstallActions url={RADIO_OFFICIAL_URL} compact /></div>
          </div>
        </div>
      </section>

      <section className="pv-bloque" aria-labelledby="pv-quienes">
        <div className="pv-marco pv-dos">
          <div>
            <h2 id="pv-quienes" className="pv-titulo">Quiénes somos</h2>
            <p className="pv-texto">
              El Ministerio Internacional Avivando el Fuego nació en 2017 en Venezuela y hoy sirve en varios países: evangelismo, radio, obras
              sociales, retiros, misiones y formación de líderes.
            </p>
            <Link href="/bienvenida" className="pv-enlace"><span>Conocer el ministerio</span> <ArrowRight aria-hidden /></Link>
            <dl className="pv-numeros">
              {NUMEROS.map((n) => <div key={n.texto} data-testid={`stat-${n.valor}`}><dd>{n.valor}</dd><dt>{n.texto}</dt></div>)}
            </dl>
          </div>
          <div className="hy-tarjeta">
            <div className="hy-titulo"><h3>¿Eres pastor o líder?</h3></div>
            <p className="pv-texto">Las iglesias aliadas mantienen su autonomía y comparten recursos y formación. No somos cobertura, somos compañeros de yugo.</p>
            <div className="hy-lista">
              <Renglon href="/alianza" icono={Handshake} titulo="Únete a la Alianza" />
              <Renglon href="/buscar-iglesia" icono={MapPinned} titulo="Buscar una iglesia cercana" />
              <Renglon href="/ficha-ministerial" icono={IdCard} titulo="Directorio de maestros" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/** El cierre de la portada: la misma invitación, para quien leyó hasta el final. */
export function CierreVisita() {
  const cerrada = useAcademiaCerrada();
  const invitacion = useTexto("home_cta").titulo;
  return (
    <section className="pv pv-marco" aria-labelledby="pv-cierre">
      <div className="pv-cierre">
        <GraduationCap aria-hidden className="pv-cierre__dibujo" />
        <h2 id="pv-cierre" className="pv-titulo">{invitacion}</h2>
        <ul className="pv-cierre__lista">
          {["Gratis", "Sin horario fijo", "Con certificado"].map((t) => <li key={t}><Check aria-hidden /> <span>{t}</span></li>)}
        </ul>
        <Link href="/registro" className="boton-dorado pv-boton--centro" data-testid="button-cta-join">
          <span>{cerrada ? "Crear mi cuenta gratis" : "Regístrate para participar en la academia"}</span> <ArrowRight aria-hidden />
        </Link>
      </div>
    </section>
  );
}
