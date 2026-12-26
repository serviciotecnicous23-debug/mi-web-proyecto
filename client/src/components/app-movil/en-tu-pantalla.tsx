// La web en la pantalla del teléfono, sin tienda: en Android el navegador la pone con un toque; en el iPhone hay que explicar
// los toques de Safari. Es la forma de tenerla en el iPhone, y en Android mientras sale en Google Play.
import { useState } from "react";
import { Check, EllipsisVertical, ExternalLink, Share, Smartphone, SquarePlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { esteAparato } from "./descarga";
import { Pasos, type Paso } from "./pasos";

/** El navegador que llevan dentro otras aplicaciones no puede poner nada en la pantalla. */
const DENTRO_DE_OTRA = /FBAN|FBAV|Instagram|Messenger|TikTok|musical_ly|BytedanceWebview|Line\/|Snapchat/i;
const ABRIR_AFUERA: Paso = { icono: ExternalLink, titulo: "Ábrela en tu navegador", texto: "Estás dentro de otra aplicación. Toca los tres puntos de arriba y elige «Abrir en el navegador»." };

export function EnElIPhone({ principal = false }: { principal?: boolean }) {
  const pasos: Paso[] = [
    { icono: Share, titulo: "Toca «Compartir»", texto: "Es el cuadro con la flecha hacia arriba. Si no lo ves, toca antes los tres puntos." },
    { icono: SquarePlus, titulo: "Elige «Agregar a Inicio»", texto: "Baja un poco en la lista. En algunos teléfonos dice «Añadir a pantalla de inicio»." },
    { icono: Check, titulo: "Toca «Agregar»", texto: "Queda en tu pantalla con el emblema. Ábrela desde ahí y entra con tu cuenta." },
  ];
  if (principal && DENTRO_DE_OTRA.test(navigator.userAgent)) pasos.unshift(ABRIR_AFUERA);
  return (
    <section className="ap-tarjeta" aria-labelledby="ap-iphone" data-testid="app-iphone">
      <p className="ap-sello"><Smartphone aria-hidden="true" /> <span>{principal ? "Para tu iPhone" : "Para iPhone y iPad"}</span></p>
      <h2 id="ap-iphone">Ponla en tu pantalla en tres toques</h2>
      <p>{principal ? "Desde esta misma página:" : "Abre esta página en el iPhone y sigue estos pasos:"}</p>
      <Pasos pasos={pasos} />
    </section>
  );
}

/** En Android, sin pasar por la tienda. `mientras`: todavía no está en Google Play. */
export function EnAndroid({ mientras }: { mientras: boolean }) {
  const { toast } = useToast();
  const { canInstall, isInstalled, install } = usePwaInstall();
  const [aMano, setAMano] = useState(false);
  if (isInstalled) return null;
  const ponerla = async () => {
    const como = await install();
    if (como === "accepted") toast({ title: "Ya está en tu pantalla", description: "Ábrela desde el emblema de Avivando el Fuego." });
    if (como === "manual") setAMano(true);
  };
  const pasos: Paso[] = [
    { icono: EllipsisVertical, titulo: "Abre el menú del navegador", texto: "Son los tres puntos de arriba a la derecha." },
    { icono: SquarePlus, titulo: "Elige «Agregar a la pantalla principal»", texto: "En algunos teléfonos dice «Instalar aplicación»." },
  ];
  if (esteAparato() === "android" && DENTRO_DE_OTRA.test(navigator.userAgent)) pasos.unshift(ABRIR_AFUERA);
  return (
    <section className="ap-tarjeta" aria-labelledby="ap-android" data-testid="app-android">
      <h2 id="ap-android">{mientras ? "¿La quieres ya?" : "Ponla en tu pantalla"}</h2>
      <p>{mientras ? "Pon la página en tu pantalla y ábrela como una aplicación. No ocupa espacio." : "Se abre como una aplicación, sin el navegador, y no ocupa espacio."}</p>
      {aMano ? <Pasos pasos={pasos} /> : (
        <button type="button" className={mientras ? "ap-suave mt-3" : "boton-dorado mt-4"} onClick={() => void ponerla()} data-listo={canInstall || undefined} data-testid="app-en-mi-pantalla"><SquarePlus aria-hidden="true" /> <span>Ponerla en mi pantalla</span></button>
      )}
    </section>
  );
}
