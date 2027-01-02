import { Link } from "wouter";
import { LegalPage, type LegalSection } from "@/components/LegalPage";

const ul = "list-disc pl-5 space-y-1.5";

const SECCIONES: LegalSection[] = [
  {
    id: "quienes",
    title: "Quiénes somos",
    body: (
      <p>
        El Ministerio Internacional Avivando el Fuego (sede en Austin, Texas, EE. UU.) es responsable de los datos que
        se tratan en esta web (ministerioavivandoelfuego.com), en la aplicación Avivando el Fuego y en la app Avivando el
        Fuego Radio.
        Para cualquier asunto de privacidad, escríbenos desde Contacto.
      </p>
    ),
  },
  {
    id: "datos",
    title: "Qué datos tratamos",
    body: (
      <>
        <p>
          <b className="text-foreground">Si solo visitas o escuchas la radio</b> no necesitas cuenta. Como cualquier
          servidor, los nuestros registran datos técnicos (dirección IP, navegador, hora) por seguridad, y el servidor de
          la radio cuenta cuántas personas escuchan.
        </p>
        <p>
          <b className="text-foreground">La escucha de la radio:</b> anotamos cuánto tiempo suena en cada aparato y de qué
          país (lo sabemos por su hora), sin guardar la dirección IP. Si entraste con tu cuenta o dejaste tu nombre al
          escribirnos, el equipo de la radio ve quién eres. Ese detalle se borra a los 120 días. En el reporte de cada
          programa queda quién escribió, sin el texto del mensaje; si borras tu conversación, también se quita tu nombre.
        </p>
        <p>
          <b className="text-foreground">Si le escribes a la radio:</b> tu mensaje y, si quieres, tu nombre y tu ciudad. No
          hace falta cuenta: tu navegador guarda una clave para mostrarte la respuesta. Solo lo lee el equipo de la radio, y lo
          dice al aire solo si tú lo permites. Se borra a los 30 días del último mensaje, o antes si tocas «Borrar mi
          conversación».
        </p>
        <p>
          <b className="text-foreground">Si creas una cuenta:</b> tu nombre, nombre de usuario, correo, teléfono, país y
          tu contraseña (guardada cifrada: nadie puede leerla). Si quieres, también foto, biografía, cargo, iglesia y
          redes sociales.
        </p>
        <p>
          <b className="text-foreground">Si te inscribes en la academia:</b> tus nombres y apellidos, tu país y cuánto
          tiempo llevas en la fe. Si quieres, también tu ciudad, tu fecha de nacimiento, tu iglesia, tu pastor y lo que
          esperas aprender.
        </p>
        <p>
          <b className="text-foreground">Lo que haces dentro:</b> publicaciones y comentarios, peticiones de oración,
          mensajes privados, inscripciones, asistencia y progreso en clases, certificados, y tu estudio personal
          (resaltados, notas y lectura de la Biblia).
        </p>
        <p>
          <b className="text-foreground">Las visitas:</b> contamos cuántas personas entran cada día a cada parte de la
          web, sin guardar quiénes son. Si entras con tu cuenta, guardamos también, durante un año, qué días y a qué hora
          vienes, cuánto tiempo estás, en qué partes de la web y si es desde un teléfono, una tableta o una computadora, para
          saber qué le sirve a cada persona y a quién le hace falta una mano.
        </p>
        <p>
          <b className="text-foreground">Los fallos de la web:</b> si algo se rompe, anotamos qué falló, en qué página y en qué
          clase de teléfono o computadora, para arreglarlo. No guardamos a quién le pasó, y se borra a los 90 días.
        </p>
        <p>
          <b className="text-foreground">Cómo nos conociste:</b> si llegaste desde una red social o un anuncio, tu
          navegador lo recuerda durante 60 días y, si creas tu cuenta, guardamos de cuál fue (por ejemplo, «un anuncio de
          Instagram»). La administración también puede anotar si te invitó alguien. Solo lo ve la administración del
          ministerio.
        </p>
        <p>
          <b className="text-foreground">La aplicación del teléfono:</b> si la usas con tu cuenta, guardamos cuándo la
          abriste por última vez y cuántos días la has usado, para no invitarte otra vez a descargarla. Si te anotas para
          probarla, o si la Administración te suma con el Gmail de tu cuenta, guardamos ese correo de Google y lo ponemos
          en la lista de prueba de Google Play, que es lo que te deja instalarla. Puedes salirte cuando quieras.
        </p>
        <p>
          <b className="text-foreground">Los avisos de la aplicación:</b> si los activas, guardamos el código que Google
          le da a tu teléfono, para poder mandártelos. Se borra al apagarlos, al salir de tu cuenta o al eliminarla.
        </p>
        <p>
          <b className="text-foreground">Ofrendas y diezmos:</b> los pagos con tarjeta los procesa Stripe; nosotros no
          vemos ni guardamos los datos de tu tarjeta. Guardamos el monto y la fecha para la contabilidad.
        </p>
        <p>
          <b className="text-foreground">Formulario de contacto:</b> tu nombre, tu correo y tu mensaje.
        </p>
      </>
    ),
  },
  {
    id: "para-que",
    title: "Para qué los usamos",
    body: (
      <ul className={ul}>
        <li>Darte el servicio: tu cuenta, las clases, la comunidad, la oración y los avisos.</li>
        <li>Cuidar la seguridad de la web y de las personas que la usan.</li>
        <li>Escribirte: verificación del correo y avisos que puedes apagar en tu Perfil.</li>
        <li>Llevar la contabilidad del ministerio.</li>
      </ul>
    ),
  },
  {
    id: "no-hacemos",
    title: "Lo que nunca hacemos",
    body: (
      <p>
        No vendemos tus datos, no los usamos para mostrarte publicidad y no hay anuncios ni rastreadores de publicidad en
        la web ni en las apps.
      </p>
    ),
  },
  {
    id: "quien-ve",
    title: "Quién ve qué",
    body: (
      <ul className={ul}>
        <li>
          Los demás miembros ven tu nombre visible, tu foto y lo que publicas en espacios comunes (Comunidad, el Club de
          lectura y el muro de oración).
        </li>
        <li>
          Tu correo y tu teléfono solo los ve la administración del ministerio; tus maestros ven tu correo para las
          clases. Si tu nombre de usuario es tu correo, los demás ven un alias en su lugar.
        </li>
        <li>
          El registro de tus visitas (cuándo entras, cuánto tiempo estás y en qué partes de la web) y si usas la aplicación
          solo lo ve la administración del ministerio.
        </li>
        <li>
          Las personas con las que te escribes, y tus amigos y vecinos en los juegos, ven si estás en línea.
        </li>
        <li>
          Quienes te acompañan en la academia (maestros, líderes, tu mentor y tu iglesia, si es aliada) ven tu avance y tu
          tiempo de estudio.
        </li>
        <li>Los mensajes privados solo los ven las personas de la conversación.</li>
        <li>Si denuncias algo, solo la administración ve tu denuncia y quién la hizo.</li>
        <li>Si bloqueas a alguien, no se le avisa.</li>
      </ul>
    ),
  },
  {
    id: "proveedores",
    title: "Servicios que nos ayudan",
    body: (
      <>
        <p>Usamos proveedores que tratan datos solo para darnos su servicio:</p>
        <ul className={ul}>
          <li>Render: aloja la web y la base de datos.</li>
          <li>Resend: envía los correos (verificación y avisos).</li>
          <li>Stripe: procesa las ofrendas con tarjeta.</li>
          <li>El servicio de notificaciones de tu navegador, si las activas.</li>
          <li>Firebase, de Google: entrega los avisos en la aplicación para Android, si los activas.</li>
          <li>Google Play: reparte la aplicación para Android y recibe tu correo de Google si estás en la lista de prueba.</li>
          <li>
            YouTube, Facebook o TikTok, solo si ves una transmisión incrustada: esas plataformas reciben datos según sus
            propias políticas.
          </li>
          <li>El servidor propio de la radio (AzuraCast).</li>
        </ul>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies y almacenamiento",
    body: (
      <p>
        Solo usamos la cookie necesaria para mantener tu sesión iniciada. En tu navegador guardamos preferencias como el
        tema claro u oscuro y el volumen de la radio, y una marca del día para no contar dos veces la misma visita. No
        usamos cookies de publicidad ni de seguimiento.
      </p>
    ),
  },
  {
    id: "tiempo",
    title: "Cuánto tiempo los guardamos",
    body: (
      <p>
        Mientras tengas tu cuenta. Los registros de ofrendas se conservan el tiempo que exige la contabilidad, y los
        registros técnicos por un tiempo limitado. Las copias de seguridad van cifradas y se borran solas a los 13 meses
        como máximo.
      </p>
    ),
  },
  {
    id: "derechos",
    title: "Tus derechos y cómo eliminar tu cuenta",
    body: (
      <>
        <p>
          Puedes ver y corregir tus datos y apagar los avisos por correo en tu{" "}
          <Link href="/perfil" className="text-primary font-semibold hover:underline">
            Perfil
          </Link>
          . También puedes pedirnos una copia o cualquier aclaración desde Contacto.
        </p>
        <p>
          <b className="text-foreground">Eliminar tu cuenta:</b> en Perfil, «Eliminar mi cuenta». Se borra lo que
          publicaste, tus mensajes privados, tus amistades, tu avance en la academia y tu estudio personal. Lo que debe
          quedar por contabilidad o historial (ofrendas, certificados de cursos, asistencias) se conserva sin tu nombre.
        </p>
        <p>
          <span>Si no puedes entrar, pídelo por escrito y lo hacemos por ti.</span>{" "}
          <Link href="/eliminar-cuenta" className="text-primary font-semibold hover:underline">
            Cómo eliminar tu cuenta
          </Link>
        </p>
      </>
    ),
  },
  {
    id: "menores",
    title: "Menores de edad",
    body: (
      <p>
        La web no está dirigida a menores de 13 años. Si eres menor de edad, úsala con el permiso de tus padres o
        tutores.
      </p>
    ),
  },
  {
    id: "app",
    title: "Aplicación Avivando el Fuego",
    body: (
      <>
        <p>
          La aplicación muestra esta misma web, con la misma cuenta: lo que haces en una se ve en la otra, y todo lo que
          dice esta política vale también ahí. No tiene anuncios ni rastreadores.
        </p>
        <p>
          Te pide permiso para usar el micrófono solo cuando grabas una nota de voz o hablas mientras juegas en línea, y para
          mandarte avisos solo cuando los activas. Las fotos y los archivos los eliges tú: no ve los demás.
        </p>
        <p>
          Lo que hablas en los juegos va cifrado y no se graba. Va directo de un teléfono a otro; si una red no lo deja, pasa por nuestro servidor, que no lo guarda.
        </p>
      </>
    ),
  },
  {
    id: "app-radio",
    title: "App Avivando el Fuego Radio",
    body: (
      <p>
        La app de la radio no crea cuentas, no tiene anuncios ni rastreadores y no pide datos personales. Guarda en tu
        teléfono solo el volumen y la calidad que elijas. Para sonar se conecta al servidor de la radio (que registra la
        dirección IP para contar oyentes) y lee de esta web la dirección de ese servidor.
      </p>
    ),
  },
  {
    id: "cambios",
    title: "Cambios en esta política",
    body: <p>Si cambiamos esta política, publicaremos aquí la versión nueva con su fecha.</p>,
  },
];

export default function Privacidad() {
  return (
    <LegalPage
      title="Política de privacidad"
      updated="1 de enero de 2027"
      intro="Cuidamos tus datos como cuidamos a las personas: pedimos solo lo necesario, no los vendemos y puedes borrarlos cuando quieras."
      sections={SECCIONES}
    />
  );
}
