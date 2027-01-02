import { enLaRadio } from "@/lib/incrustado";
import { leerMensajeDeLaRadio, SALUDO_DE_LA_WEB } from "@/lib/radio-mensajes";
import { ConQuien, Programa } from "@/components/radio-vivo";
import { useRadioEnVivo } from "@/hooks/use-radio-en-vivo";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Radio, X } from "lucide-react";
import { RUTAS } from "@shared/rutas-livianas";
import {
  AZURACAST_STATION_SHORTCODE,
  DEFAULT_AZURACAST_STATION_URL,
  type RadioStationPayload,
} from "@shared/radio";

export const RADIO_PATH = "/radio";

/**
 * La radio de la web es la ORIGINAL: la página pública de AzuraCast con el tema de
 * fuego. Se muestra en un iframe para que cualquier cambio de diseño de la radio se vea
 * aquí sin tocar la web. Desde la v20 del tema se ve igual que en su propia dirección,
 * con sus cuatro botones: la radio saluda, la web contesta, y «Juegos» y «Ministerio»
 * abren esas páginas aquí mismo sin cortar la radio (ver lib/radio-mensajes.ts).
 *
 * El iframe vive en App.tsx, fuera de las páginas (cada página monta su propio
 * <Layout>), y NO se desmonta al cambiar de página: así la radio sigue sonando
 * mientras la persona navega. Fuera de /radio queda oculto y aparece la barrita
 * flotante para volver o cerrar. Moverlo de sitio en el DOM lo recargaría, por eso
 * siempre está en el mismo contenedor y solo cambia la clase.
 */
function useStationUrl(enabled: boolean) {
  return useQuery({
    queryKey: ["radio-dock-station-url"],
    enabled,
    staleTime: Infinity,
    retry: 1,
    queryFn: async (): Promise<string> => {
      const res = await fetch(RUTAS.radio.station);
      if (!res.ok) throw new Error("No se pudo leer la emisora");
      const data: RadioStationPayload = await res.json();
      return data.provider?.stationUrl || DEFAULT_AZURACAST_STATION_URL;
    },
  });
}

/** Lo que suena ahora en la emisora (API pública de AzuraCast, con CORS abierto). */
function useOnAir(stationUrl: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["radio-dock-on-air", stationUrl],
    enabled: enabled && !!stationUrl,
    refetchInterval: 30_000,
    staleTime: 20_000,
    retry: false,
    queryFn: async (): Promise<string> => {
      const origin = new URL(stationUrl!).origin;
      const res = await fetch(`${origin}/api/nowplaying/${AZURACAST_STATION_SHORTCODE}`);
      if (!res.ok) return "";
      const data = await res.json();
      const song = data?.now_playing?.song;
      return song?.title ? [song.title, song.artist].filter(Boolean).join(" · ") : "";
    },
  });
}

export function RadioDock() {
  // dentro de la página de la radio ya suena la radio: aquí no hace falta otra
  if (enLaRadio()) return null;
  return <RadioDockWeb />;
}

function RadioDockWeb() {
  const [location, setLocation] = useLocation();
  const onRadio = location === RADIO_PATH;
  const [alive, setAlive] = useState(onRadio);
  const [loaded, setLoaded] = useState(false);
  // Un video o audio de la web empezó a sonar: la radio se calla para no sonar encima.
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const onMediaPlay = () => {
      if (alive && !onRadio) {
        setPaused(true);
        setLoaded(false);
      }
    };
    window.addEventListener("avivando:media-play", onMediaPlay);
    return () => window.removeEventListener("avivando:media-play", onMediaPlay);
  }, [alive, onRadio]);
  useEffect(() => {
    if (onRadio) setPaused(false);
  }, [onRadio]);

  useEffect(() => {
    if (onRadio) setAlive(true);
  }, [onRadio]);

  // Con la barrita visible, la página deja sitio abajo y el botón de subir se aparta.
  const miniVisible = alive && !onRadio;
  useEffect(() => {
    document.documentElement.classList.toggle("radio-alive", alive);
    return () => document.documentElement.classList.remove("radio-alive");
  }, [alive]);
  useEffect(() => {
    document.documentElement.classList.toggle("radio-mini-open", miniVisible);
    return () => document.documentElement.classList.remove("radio-mini-open");
  }, [miniVisible]);

  const station = useStationUrl(alive);
  const src = station.data ?? (station.isError ? DEFAULT_AZURACAST_STATION_URL : undefined);
  const onAir = useOnAir(src, alive && !onRadio);
  const vivo = useRadioEnVivo(miniVisible);

  // v20 del tema: la radio saluda al cargar; la web contesta, y desde entonces sus botones
  // «Juegos» y «Ministerio» piden abrir esas páginas aquí (la radio sigue sonando debajo).
  // Solo se escucha al marco de la radio, desde su dirección, y solo las rutas de la lista.
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [saludos, setSaludos] = useState(0);
  useEffect(() => {
    if (!src) return;
    let origenRadio: string;
    try {
      origenRadio = new URL(src).origin;
    } catch {
      return;
    }
    const onMessage = (e: MessageEvent) => {
      const marco = frameRef.current?.contentWindow;
      if (!marco || e.source !== marco || e.origin !== origenRadio) return;
      const mensaje = leerMensajeDeLaRadio(e.data);
      if (!mensaje) return;
      if (mensaje.tipo === "hola") {
        marco.postMessage(SALUDO_DE_LA_WEB, origenRadio);
        setSaludos((n) => n + 1);
      } else setLocation(mensaje.ruta);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [src, setLocation]);

  // Quien entró con su cuenta: la web le da a la radio un pase firmado, y en los reportes de la radio sale su nombre
  // (server/radio-escucha.ts). Si no se puede, la radio suena igual.
  const { user } = useAuth();
  const cuenta = user?.id;
  useEffect(() => {
    if (!saludos || !cuenta || !src) return;
    let sigue = true;
    const darElPase = () =>
      fetch("/api/radio/pase", { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (sigue && typeof d?.pase === "string") frameRef.current?.contentWindow?.postMessage({ af: "web", tipo: "pase", pase: d.pase }, new URL(src).origin);
        })
        .catch(() => {});
    void darElPase();
    // (dura 12 horas)
    const cada = window.setInterval(darElPase, 11 * 3600_000);
    return () => {
      sigue = false;
      window.clearInterval(cada);
    };
  }, [saludos, cuenta, src]);

  if (!alive) return null;

  const close = () => {
    setAlive(false);
    setLoaded(false);
  };

  return (
    <>
      <div
        className={`radio-dock ${onRadio ? "radio-dock--visible" : "radio-dock--hidden"}`}
        aria-hidden={!onRadio}
        inert={!onRadio}
        data-testid="radio-dock"
      >
        {onRadio && !loaded && (
          <div className="radio-dock__loading" role="status">
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            Abriendo la radio…
          </div>
        )}
        {src && !paused && (
          <iframe
            ref={frameRef}
            src={src}
            title="Radio Avivando el Fuego"
            // web-share y clipboard-write: el botón "Compartir" de la radio abre la ventana
            // de compartir del teléfono (o copia el enlace) también dentro de la web.
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media; web-share; clipboard-write"
            referrerPolicy="strict-origin-when-cross-origin"
            className="radio-dock__frame"
            onLoad={() => setLoaded(true)}
            data-testid="radio-dock-frame"
          />
        )}
      </div>

      {!onRadio && (
        <div className="radio-mini" role="region" aria-label="Radio abierta" data-testid="radio-mini">
          <Link href={RADIO_PATH} className="radio-mini__open" data-testid="radio-mini-open">
            <span className="radio-mini__icon" aria-hidden="true">
              <Radio className="h-4 w-4" />
            </span>
            <span className="radio-mini__text">
              <span className="radio-mini__title">{vivo ? <><span className="sello-vivo">EN VIVO</span> <Programa vivo={vivo} /></> : "Radio Avivando el Fuego"}</span>
              <span className="radio-mini__song">
                {paused ? "En pausa · Toca para volver a la radio" : vivo ? <ConQuien vivo={vivo} /> : onAir.data ? `En el aire: ${onAir.data}` : "Toca para volver a la radio"}
              </span>
            </span>
          </Link>
          <button
            type="button"
            className="radio-mini__close"
            aria-label="Cerrar la radio"
            onClick={close}
            data-testid="radio-mini-close"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
