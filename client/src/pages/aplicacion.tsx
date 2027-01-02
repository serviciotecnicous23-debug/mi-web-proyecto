// La aplicación del ministerio (26-dic-2026, pedido de Luis): cómo tenerla en cada teléfono. Aquí llega «Descarga nuestra
// aplicación» cuando no puede ir directo a Google Play. Lo de Android va primero y abierto en cualquier teléfono, también en el
// iPhone (Luis, 30-dic-2026): los correos invitan a la de Android, y a quien los abría en un iPhone le salía la otra y esa
// quedaba escondida. Lo del iPhone va debajo, plegado, hasta que esté en su tienda. En qué va (en prueba, publicada o quitada)
// lo dice el servidor (server/app-movil.ts).
import type { ReactNode } from "react";
import { BadgeCheck, ChevronDown, Download, Heart, Share2 } from "lucide-react";
import { useMiPrueba, vieneAInstalar } from "@/components/app-movil/api-app";
import { EnAndroid, EnElIPhone } from "@/components/app-movil/en-tu-pantalla";
import { DosTelefonos, EMBLEMA, esteAparato, pantallasEn, useYaLaTiene } from "@/components/app-movil/descarga";
import { Probarla } from "@/components/app-movil/probarla";
import { ParaTuPantalla } from "@/components/app-movil/widgets";
import { Layout } from "@/components/layout";
import { Volver } from "@/components/volver";
import { useAuth } from "@/hooks/use-auth";
import { useTextosWeb } from "@/hooks/use-textos-web";
import { useToast } from "@/hooks/use-toast";
import { t, useIdioma } from "@/idioma/contexto";
import { compartirEnlace } from "@/lib/compartir-y-calendario";
import { ENLACE_TIENDA, RUTA_DESCARGAR, yaPuedeInstalarla, type EstadoApp } from "@shared/app-movil";
import "@/components/academia/recorrido.css";
import "@/components/app-movil/aplicacion.css";

/** Las pantallas de verdad, las mismas de la ficha de Google Play. Las tres con `soloEs` todavía no están en otras lenguas. */
const PANTALLAS = [
  { foto: "salon", titulo: "Tu academia bíblica", texto: "Cinco niveles, a tu ritmo." },
  { foto: "leccion", titulo: "Lee o escucha", texto: "Todas las lecciones tienen voz." },
  { foto: "radio", titulo: "La radio, 24 horas", texto: "Adoración y prédicas en vivo.", soloEs: true },
  { foto: "biblia", titulo: "La Biblia completa", texto: "Resalta y escribe tus notas.", soloEs: true },
  { foto: "practica", titulo: "Practica lo aprendido", texto: "Ejercicios cortos que cuentan para tu nota." },
  { foto: "oracion", titulo: "Oren unos por otros", texto: "Comparte tu petición con la comunidad.", soloEs: true },
  { foto: "juego", titulo: "Aprende jugando", texto: "Sirve en el templo del rey Ezequías." },
  { foto: "carne", titulo: "Tu carné y tus logros", texto: "Y un certificado al terminar cada nivel." },
];

function EnGooglePlay() {
  return (
    <section className="ap-tarjeta" aria-labelledby="ap-tienda" data-testid="app-tienda">
      <p className="ap-sello" data-bien=""><BadgeCheck aria-hidden="true" /> <span>Para teléfonos Android</span></p>
      <h2 id="ap-tienda">Descárgala en Google Play</h2>
      <p>Se instala en un minuto y entras con tu misma cuenta.</p>
      <a href={ENLACE_TIENDA} className="boton-dorado mt-4" data-testid="app-descargar"><Download aria-hidden="true" /> <span>Descargar la aplicación</span></a>
    </section>
  );
}

/** Lo de Android, según en qué va la aplicación. */
function ParaAndroid({ estado, enIphone = false }: { estado: EstadoApp; enIphone?: boolean }) {
  const { user } = useAuth();
  const mia = useMiPrueba(!!user && estado === "prueba");
  if (estado === "publicada") return <EnGooglePlay />;
  // quien ya puede instalar la de Google Play no necesita además la página en su pantalla: tendría dos iguales
  const instalando = estado === "prueba" && (mia.data?.correo ? yaPuedeInstalarla(mia.data) : vieneAInstalar());
  // poner la página en la pantalla de un Android se hace desde ese Android: en un iPhone el botón explicaría otros toques
  return <>{estado === "prueba" && <Probarla />}{!instalando && !enIphone && <EnAndroid mientras={estado === "prueba"} />}</>;
}

/** En la computadora: el código que la abre en el teléfono. */
function ConElTelefono() {
  return (
    <div className="ap-qr" data-testid="app-qr">
      <img src="/app/qr.svg" width={148} height={148} alt="Código QR que abre la aplicación en tu teléfono" />
      <div>
        <b>Apunta con la cámara de tu teléfono</b>
        <p>O escribe esta dirección en él:</p>
        <a href={RUTA_DESCARGAR} translate="no">{`${window.location.host}${RUTA_DESCARGAR}`}</a>
      </div>
    </div>
  );
}

function YaLaTienes() {
  return (
    <section className="ap-tarjeta" aria-labelledby="ap-tienes" data-testid="app-ya-la-tienes">
      <p className="ap-sello" data-bien=""><BadgeCheck aria-hidden="true" /> <span>Ya la tienes</span></p>
      <h2 id="ap-tienes">Estás dentro de la aplicación</h2>
      <p>Se pone al día sola: lo nuevo de la página aparece aquí sin que descargues nada.</p>
    </section>
  );
}

function Plegable({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <details className="ap-plegable">
      <summary><span>{titulo}</span> <ChevronDown aria-hidden="true" /></summary>
      {children}
    </details>
  );
}

function Preguntas({ estado }: { estado: EstadoApp }) {
  return (
    <section aria-labelledby="ap-preguntas">
      <h2 id="ap-preguntas" className="ap-h2">Lo que suelen preguntar</h2>
      <div className="ap-preguntas">
        <Plegable titulo="¿Cuánto cuesta?"><p>Nada. Es gratis, y no tiene anuncios ni compras.</p></Plegable>
        <Plegable titulo="¿Necesito otra cuenta?"><p>No. Entras con la misma cuenta de esta página, y lo que avances en una aparece en la otra.</p></Plegable>
        {estado === "prueba" && <Plegable titulo="¿Es seguro probarla?"><p>Sí. Se instala desde Google Play, como cualquier otra, y muestra esta misma página. Puedes quitarla cuando quieras.</p></Plegable>}
        {estado !== "apagada" && <Plegable titulo="¿Qué gano con la aplicación de Android?"><p>La radio y las lecciones siguen sonando con la pantalla apagada, y las controlas desde los avisos del teléfono.</p></Plegable>}
        <Plegable titulo="¿Está en la App Store del iPhone?"><p>Todavía no. En el iPhone puedes poner la página en tu pantalla: se abre como una aplicación y tiene lo mismo.</p></Plegable>
      </div>
    </section>
  );
}

export default function AplicacionPage() {
  const estado = useTextosWeb()?.app;
  const lengua = pantallasEn(useIdioma().idioma);
  const { toast } = useToast();
  const aparato = esteAparato();
  const dentro = useYaLaTiene();
  const enComputadora = aparato === "computadora" && !dentro;
  const compartir = () => compartirEnlace({ titulo: t("La aplicación Avivando el Fuego"), texto: t("La academia, la Biblia, la oración y la radio en tu teléfono. Es gratis:"), url: `${window.location.origin}${RUTA_DESCARGAR}` }, toast);
  return (
    <Layout>
      <div className="ap" data-testid="pagina-aplicacion">
        <header className="ap-portada">
          <div className="ap-marco">
            <div className="ap-portada-texto">
              <Volver a="/" texto="Inicio" className="ap-volver" />
              <div className="ap-portada-nombre">
                <img src={EMBLEMA} width={76} height={76} alt="" />
                <h1>Avivando el Fuego, en tu teléfono</h1>
              </div>
              <p>La academia, la Biblia, la oración y la radio en una sola aplicación. Es gratis y sin anuncios.</p>
              {enComputadora && <ConElTelefono />}
            </div>
            <DosTelefonos className="ap-portada-telefonos" />
          </div>
        </header>

        <div className="ap-marco ap-cuerpo" data-computadora={enComputadora || undefined}>
          {!estado ? <div className="ap-hueco" aria-hidden="true" /> : dentro ? <><ParaTuPantalla /><YaLaTienes /></> : enComputadora ? (
            <div className="ap-columnas">
              <div><ParaAndroid estado={estado} /></div>
              <div><EnElIPhone /></div>
            </div>
          ) : aparato === "iphone" && estado === "apagada" ? (
            // la de Android no se ofrece: en el iPhone lo primero es lo suyo
            <>
              <EnElIPhone principal />
              <Plegable titulo="¿Tienes un teléfono Android?"><ParaAndroid estado={estado} /></Plegable>
            </>
          ) : (
            <>
              <ParaAndroid estado={estado} enIphone={aparato === "iphone"} />
              <Plegable titulo="¿Tienes un iPhone o un iPad?"><EnElIPhone principal={aparato === "iphone"} /></Plegable>
            </>
          )}

          <section aria-labelledby="ap-pantallas">
            <h2 id="ap-pantallas" className="ap-h2">Así se ve por dentro</h2>
            <ul className="ap-tira" data-testid="app-pantallas">
              {PANTALLAS.filter((p) => lengua === "es" || !p.soloEs).map((p) => (
                <li key={p.foto}>
                  <span className="ap-telefono"><img src={`/app/${lengua}/${p.foto}.webp`} width={460} height={800} alt="" loading="lazy" /></span>
                  <b>{p.titulo}</b>
                  <small>{p.texto}</small>
                </li>
              ))}
            </ul>
          </section>

          {estado && <Preguntas estado={estado} />}

          <section className="ap-tarjeta ap-compartir" aria-labelledby="ap-compartir">
            <Heart aria-hidden="true" />
            <div>
              <h2 id="ap-compartir">Compártela con alguien</h2>
              <p>El mismo enlace sirve para Android y para iPhone.</p>
            </div>
            <button type="button" className="ap-suave" onClick={() => void compartir()} data-testid="app-compartir"><Share2 aria-hidden="true" /> <span>Compartir el enlace</span></button>
          </section>
          {estado !== "apagada" && <p className="ap-legal">Google Play es una marca de Google LLC.</p>}
        </div>
      </div>
    </Layout>
  );
}
