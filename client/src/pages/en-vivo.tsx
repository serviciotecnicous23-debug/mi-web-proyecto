import { useState, useRef, useEffect } from "react";
import Hls from "hls.js";
import { Link } from "wouter";
import { Hueco, NoLlego, Pagina, Portada } from "@/components/pagina/pagina";
import "@/components/pagina/en-vivo.css";
import { useTexto } from "@/hooks/use-textos-web";
import { Button } from "@/components/ui/button";
import { useLiveRoom, useLiveStreamConfig } from "@/hooks/use-users";
import { useAuth } from "@/hooks/use-auth";
import { useRadioEnVivo } from "@/hooks/use-radio-en-vivo";
import { ConQuien, Programa } from "@/components/radio-vivo";
import LiveRoom from "@/components/LiveRoom";
import { FUNCIONES, enOrden, horaFuncion } from "@shared/en-vivo";
import { isTeacherOrAdminRole } from "@/lib/utils";
import { loginUrl } from "@/lib/login-redirect";
import {
  Radio, Mic, Calendar, Video,
  Tv, Signal, Music, ExternalLink, AlertTriangle, Cast,
} from "lucide-react";
import { SiYoutube, SiFacebook, SiTiktok } from "react-icons/si";

function extractYouTubeId(url: string): string | null {
  try {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
    ];
    for (const p of patterns) {
      const m = url.match(p);
      if (m && m[1]) return m[1];
    }
    if (url.match(/youtube\.com/)) {
      const parsed = new URL(url);
      const v = parsed.searchParams.get("v");
      if (v) return v;
    }
  } catch {
    return null;
  }
  return null;
}

function extractYouTubeChannelId(url: string): string | null {
  try {
    const m = url.match(/youtube\.com\/(?:channel|c)\/([^/\?]+)/);
    if (m && m[1]) return m[1];
  } catch {
    return null;
  }
  return null;
}

// Build the best YouTube embed URL from any YouTube link
function buildYouTubeEmbedUrl(sourceUrl: string): { videoId: string | null; channelId: string | null; embedUrl: string; watchUrl: string } | null {
  // Try video ID first
  const videoId = extractYouTubeId(sourceUrl);
  if (videoId) {
    return {
      videoId,
      channelId: null,
      embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1&origin=${window.location.origin}`,
      watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    };
  }
  // Try channel live stream
  const channelId = extractYouTubeChannelId(sourceUrl);
  if (channelId) {
    return {
      videoId: null,
      channelId,
      embedUrl: `https://www.youtube.com/embed/live_stream?channel=${channelId}&autoplay=1&enablejsapi=1&origin=${window.location.origin}`,
      watchUrl: sourceUrl,
    };
  }
  return null;
}

function extractFacebookVideoUrl(url: string): string {
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&width=560&height=315&autoplay=true&mute=false`;
}

function extractTikTokVideoId(url: string): string | null {
  try {
    const m = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
    if (m && m[1]) return m[1];
    const m2 = url.match(/vm\.tiktok\.com\/(\w+)/);
    if (m2 && m2[1]) return m2[1];
  } catch {}
  return null;
}

function isTikTokLive(url: string): boolean {
  return /tiktok\.com\/@[^/]+\/live/i.test(url);
}

function getSourceIcon(type: string) {
  switch (type) {
    case "youtube": return <SiYoutube className="w-4 h-4" />;
    case "facebook": return <SiFacebook className="w-4 h-4" />;
    case "tiktok": return <SiTiktok className="w-4 h-4" />;
    case "restream": return <Cast className="w-4 h-4" />;
    case "hls": return <Signal className="w-4 h-4" />;
    case "radio": return <Radio className="w-4 h-4" />;
    default: return <Tv className="w-4 h-4" />;
  }
}

function getSourceLabel(type: string) {
  switch (type) {
    case "youtube": return "YouTube";
    case "facebook": return "Facebook";
    case "tiktok": return "TikTok";
    case "restream": return "Restream";
    case "hls": return "Stream directo";
    case "radio": return "Radio";
    case "custom": return "Transmisión externa";
    default: return "En vivo";
  }
}

// La radio de la web es la ORIGINAL (página pública de AzuraCast, ver RadioDock):
// aquí solo se invita a abrirla. Antes había un reproductor propio con otro diseño.
function RadioOnAir({ compact = false }: { compact?: boolean }) {
  const vivo = useRadioEnVivo();
  const button = (
    <Link href="/radio" className={compact ? "pg-suave" : "pg-boton"} data-testid="button-open-radio">
      <Radio aria-hidden="true" />
      Escuchar la radio
    </Link>
  );
  if (compact) {
    return (
      <div className="pg-parte" data-testid="radio-on-air">
        <p className="pg-texto">{vivo ? <><span className="sello-vivo">EN VIVO</span> <Programa vivo={vivo} /></> : "¿Prefieres solo audio? La radio sigue al aire."}</p>
        {button}
      </div>
    );
  }
  return (
    <div className="pg-vacio" data-testid="radio-on-air">
      <i aria-hidden="true"><Radio /></i>
      <b>{vivo ? <><span className="sello-vivo">EN VIVO</span> <Programa vivo={vivo} /></> : "Avivando el Fuego Radio"}</b>
      <p>{vivo ? <ConQuien vivo={vivo} /> : "Ahora no hay transmisión de video. La radio está al aire las 24 horas."}</p>
      {button}
    </div>
  );
}

function YouTubePlayer({ sourceUrl }: { sourceUrl: string }) {
  const [embedError, setEmbedError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const ytData = buildYouTubeEmbedUrl(sourceUrl);

  if (!ytData) {
    return (
      <div className="vv-aviso">
        <AlertTriangle className="text-yellow-400" aria-hidden="true" />
        <b>URL de YouTube no válida</b>
        <Button variant="outline" onClick={() => window.open(sourceUrl, "_blank")}>
          <ExternalLink className="w-4 h-4 mr-2" /> Abrir enlace original
        </Button>
      </div>
    );
  }

  // Load YouTube IFrame API and create player with proper error handling
  useEffect(() => {
    setEmbedError(false);
    setIsLoading(true);

    // Unique div id for this player instance
    const playerId = "yt-player-" + Date.now();
    if (playerContainerRef.current) {
      playerContainerRef.current.innerHTML = `<div id="${playerId}" style="width:100%;height:100%"></div>`;
    }

    // Destroy previous player
    if (playerRef.current) {
      try { playerRef.current.destroy(); } catch {}
      playerRef.current = null;
    }

    const createPlayer = () => {
      if (!(window as any).YT?.Player) return;

      const playerConfig: any = {
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            setIsLoading(false);
          },
          onError: (event: any) => {
            // Error codes: 2=invalid param, 5=HTML5 error, 100=not found, 101/150/153=embed restricted
            const code = event?.data;
            console.warn("YouTube Player Error:", code);
            if (code === 150 || code === 153 || code === 101 || code === 100) {
              setEmbedError(true);
              setIsLoading(false);
            } else if (code === 5) {
              // HTML5 player error - try reopening
              setEmbedError(true);
              setIsLoading(false);
            } else {
              setEmbedError(true);
              setIsLoading(false);
            }
          },
          onStateChange: (event: any) => {
            // -1=unstarted, 0=ended, 1=playing, 2=paused, 3=buffering, 5=cued
            if (event?.data === 1 || event?.data === 3) {
              setIsLoading(false);
              setEmbedError(false);
            }
          },
        },
      };

      // Use videoId or channel live_stream
      if (ytData.videoId) {
        playerConfig.videoId = ytData.videoId;
      } else if (ytData.channelId) {
        playerConfig.playerVars.channel = ytData.channelId;
        playerConfig.videoId = undefined;
        // For channel live streams, use the embed URL approach
        playerConfig.playerVars.listType = undefined;
      }

      try {
        playerRef.current = new (window as any).YT.Player(playerId, playerConfig);
      } catch (err) {
        console.error("Failed to create YT player:", err);
        setEmbedError(true);
        setIsLoading(false);
      }
    };

    // Load the YouTube IFrame API script if not already loaded
    if ((window as any).YT?.Player) {
      createPlayer();
    } else {
      // Set callback
      const prevCallback = (window as any).onYouTubeIframeAPIReady;
      (window as any).onYouTubeIframeAPIReady = () => {
        if (prevCallback) prevCallback();
        createPlayer();
      };

      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(tag);
      } else {
        // Script already exists but API not ready yet — poll
        const interval = setInterval(() => {
          if ((window as any).YT?.Player) {
            clearInterval(interval);
            createPlayer();
          }
        }, 200);
        setTimeout(() => clearInterval(interval), 10000);
      }
    }

    // Fallback timeout: if nothing happens after 8 seconds, show error
    const fallbackTimer = setTimeout(() => {
      if (isLoading && !embedError) {
        // Check if player actually started playing
        try {
          const state = playerRef.current?.getPlayerState?.();
          if (state === undefined || state === -1 || state === null) {
            setEmbedError(true);
            setIsLoading(false);
          }
        } catch {
          // If we can't read state, probably an error
          setEmbedError(true);
          setIsLoading(false);
        }
      }
    }, 10000);

    return () => {
      clearTimeout(fallbackTimer);
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch {}
        playerRef.current = null;
      }
    };
  }, [sourceUrl]);

  if (embedError) {
    return (
      <div className="vv-aviso">
        <SiYoutube className="text-red-500" aria-hidden="true" />
        <b>Este video no permite reproducirse aquí</b>
        <p>
          El creador del video ha restringido su reproducción fuera de YouTube (error de embed).
          Puedes verlo directamente en YouTube haciendo clic abajo.
        </p>
        <div>
          <Button variant="default" className="gap-2" onClick={() => window.open(ytData.watchUrl, "_blank")}>
            <SiYoutube className="w-5 h-5" /> Ver en YouTube
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => {
              // Copy link to clipboard
              navigator.clipboard?.writeText(ytData.watchUrl);
            }}
          >
            <ExternalLink className="w-4 h-4" /> Copiar enlace
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="aspect-video w-full rounded-md overflow-hidden bg-black relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
          <div className="flex flex-col items-center gap-3">
            <SiYoutube className="w-12 h-12 text-red-500 animate-pulse" />
            <p className="text-white/70 text-sm">Cargando video...</p>
          </div>
        </div>
      )}
      <div ref={playerContainerRef} className="w-full h-full" />
    </div>
      <div className="vv-salir">
        <Button variant="secondary" className="gap-2" onClick={() => window.open(ytData.watchUrl, "_blank")}>
          <ExternalLink className="w-4 h-4" /> YouTube
        </Button>
      </div>
    </>
  );
}

function HlsPlayer({ sourceUrl }: { sourceUrl: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !sourceUrl) return;

    setError(false);
    setLoading(true);

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        maxBufferLength: 10,
        maxMaxBufferLength: 30,
      });
      hlsRef.current = hls;
      hls.loadSource(sourceUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setLoading(false);
        video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setError(true);
          setLoading(false);
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            setTimeout(() => hls.startLoad(), 3000);
          } else {
            hls.destroy();
          }
        }
      });
      return () => { hls.destroy(); hlsRef.current = null; };
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      // Safari native HLS
      video.src = sourceUrl;
      video.addEventListener("loadedmetadata", () => {
        setLoading(false);
        video.play().catch(() => {});
      });
      video.addEventListener("error", () => { setError(true); setLoading(false); });
    } else {
      setError(true);
      setLoading(false);
    }
  }, [sourceUrl]);

  if (error) {
    return (
      <div className="vv-aviso">
        <Signal className="text-purple-400" aria-hidden="true" />
        <b>No se pudo conectar con el stream</b>
        <p>Verifica que la URL del stream HLS sea correcta y que el servidor esté transmitiendo.</p>
        <Button variant="outline" onClick={() => { setError(false); setLoading(true); hlsRef.current?.startLoad(); }}>
          Reintentar conexión
        </Button>
      </div>
    );
  }

  return (
    <div className="aspect-video w-full rounded-md overflow-hidden bg-black relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-10">
          <div className="flex flex-col items-center gap-2 text-white">
            <Signal className="w-8 h-8 animate-pulse text-purple-400" />
            <p className="text-sm">Conectando al stream...</p>
          </div>
        </div>
      )}
      <video
        ref={videoRef}
        className="w-full h-full"
        controls
        autoPlay
        playsInline
        data-testid="video-hls-player"
      />
    </div>
  );
}

function RestreamPlayer({ sourceUrl }: { sourceUrl: string }) {
  // Restream.io provides embeddable players via iframe
  // Example URL: https://player.restream.io/player/xxxxxxxx
  // Or custom Restream embed URLs
  const embedUrl = sourceUrl.includes("?") ? sourceUrl : `${sourceUrl}?autoplay=true`;

  return (
    <>
    <div className="aspect-video w-full rounded-md overflow-hidden bg-black relative">
      <iframe
        src={embedUrl}
        className="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        title="Restream - Transmisión en Vivo"
        data-testid="iframe-restream-player"
        style={{ border: "none" }}
      />
    </div>
      <div className="vv-salir">
        <Button variant="secondary" className="gap-2" onClick={() => window.open(sourceUrl, "_blank")}>
          <ExternalLink className="w-4 h-4" /> Abrir Player
        </Button>
      </div>
    </>
  );
}

function FacebookPlayer({ sourceUrl }: { sourceUrl: string }) {
  const [isLoading, setIsLoading] = useState(true);
  const [embedError, setEmbedError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const sdkRendered = useRef(false);

  useEffect(() => {
    setIsLoading(true);
    setEmbedError(false);
    sdkRendered.current = false;

    let cancelled = false;

    const renderWithSDK = () => {
      if (cancelled || !containerRef.current || sdkRendered.current) return;
      sdkRendered.current = true;

      const wrapper = containerRef.current;
      wrapper.innerHTML = '';

      const fbDiv = document.createElement("div");
      fbDiv.className = "fb-video";
      fbDiv.setAttribute("data-href", sourceUrl);
      fbDiv.setAttribute("data-width", "auto");
      fbDiv.setAttribute("data-allowfullscreen", "true");
      fbDiv.setAttribute("data-autoplay", "true");
      fbDiv.setAttribute("data-show-text", "false");
      wrapper.appendChild(fbDiv);

      try {
        (window as any).FB.XFBML.parse(wrapper, () => {
          if (cancelled) return;
          setTimeout(() => {
            if (cancelled) return;
            const iframe = wrapper.querySelector("iframe");
            if (iframe) {
              setIsLoading(false);
            } else {
              renderIframeFallback();
            }
          }, 3000);
        });
      } catch {
        renderIframeFallback();
      }
    };

    const renderIframeFallback = () => {
      if (cancelled || !containerRef.current) return;
      const wrapper = containerRef.current;
      wrapper.innerHTML = '';

      const iframe = document.createElement("iframe");
      iframe.src = extractFacebookVideoUrl(sourceUrl);
      iframe.className = "w-full h-full";
      iframe.allow = "autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      iframe.allowFullscreen = true;
      iframe.title = "Facebook Live";
      iframe.style.border = "none";
      wrapper.appendChild(iframe);

      setIsLoading(false);
    };

    // Try loading Facebook SDK
    if ((window as any).FB) {
      renderWithSDK();
    } else {
      const prevInit = (window as any).fbAsyncInit;
      (window as any).fbAsyncInit = function () {
        (window as any).FB.init({ xfbml: false, version: "v21.0" });
        if (typeof prevInit === "function") prevInit();
        if (!cancelled) renderWithSDK();
      };

      if (!document.getElementById("facebook-jssdk")) {
        const js = document.createElement("script");
        js.id = "facebook-jssdk";
        js.src = "https://connect.facebook.net/es_LA/sdk.js";
        js.onerror = () => { if (!cancelled) renderIframeFallback(); };
        document.head.appendChild(js);
      } else if (!(window as any).FB) {
        // Script exists but SDK not ready — fall back to iframe
        renderIframeFallback();
      }

      // Timeout: if SDK doesn't load in 6 seconds, use iframe fallback
      setTimeout(() => {
        if (!cancelled && !sdkRendered.current) {
          renderIframeFallback();
        }
      }, 6000);
    }

    return () => { cancelled = true; };
  }, [sourceUrl]);

  if (embedError) {
    return (
      <div className="vv-aviso">
        <SiFacebook className="text-blue-500" aria-hidden="true" />
        <b>No se pudo reproducir aquí</b>
        <p>
          La transmisión de Facebook tiene restricciones de reproducción externa.
          Puedes verla directamente en Facebook.
        </p>
        <div>
          <Button variant="default" className="gap-2" onClick={() => window.open(sourceUrl, "_blank")}>
            <SiFacebook className="w-5 h-5" /> Ver en Facebook
          </Button>
          <Button variant="outline" className="gap-2" onClick={() => navigator.clipboard?.writeText(sourceUrl)}>
            <ExternalLink className="w-4 h-4" /> Copiar enlace
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="aspect-video w-full rounded-md overflow-hidden bg-black relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
          <div className="flex flex-col items-center gap-3">
            <SiFacebook className="w-12 h-12 text-blue-500 animate-pulse" />
            <p className="text-white/70 text-sm">Cargando video de Facebook...</p>
          </div>
        </div>
      )}
      <div
        ref={containerRef}
        className="w-full h-full [&_iframe]:w-full! [&_iframe]:h-full! [&_.fb-video]:w-full [&_.fb-video]:h-full [&_.fb_iframe_widget]:w-full [&_.fb_iframe_widget]:h-full [&_span]:block [&_span]:w-full [&_span]:h-full"
        data-testid="facebook-player-container"
      />
    </div>
      <div className="vv-salir">
        <Button variant="secondary" className="gap-2" onClick={() => window.open(sourceUrl, "_blank")}>
          <ExternalLink className="w-4 h-4" /> Facebook
        </Button>
      </div>
    </>
  );
}

function TikTokPlayer({ sourceUrl }: { sourceUrl: string }) {
  const [isLoading, setIsLoading] = useState(true);
  const [embedError, setEmbedError] = useState(false);
  const isLive = isTikTokLive(sourceUrl);
  const videoId = extractTikTokVideoId(sourceUrl);

  useEffect(() => {
    setIsLoading(true);
    setEmbedError(false);

    if (isLive || !videoId) {
      // TikTok Live cannot be embedded, or no video ID — show fallback
      setIsLoading(false);
      setEmbedError(true);
      return;
    }

    // For regular videos, load TikTok embed script
    if (!document.querySelector('script[src*="tiktok.com/embed.js"]')) {
      const script = document.createElement("script");
      script.src = "https://www.tiktok.com/embed.js";
      script.async = true;
      document.head.appendChild(script);
    }

    const timer = setTimeout(() => setIsLoading(false), 3000);
    return () => clearTimeout(timer);
  }, [sourceUrl, isLive, videoId]);

  if (embedError || isLive || !videoId) {
    return (
      <div className="vv-aviso">
        <SiTiktok aria-hidden="true" />
        <b>{isLive ? "Transmisión en TikTok Live" : "Video de TikTok"}</b>
        <p>
          {isLive
            ? "TikTok Live no permite la reproducción embebida. Abre la transmisión directamente en TikTok para verla en vivo."
            : "No se pudo cargar el video de TikTok. Ábrelo directamente en la aplicación."}
        </p>
        <div>
          <Button variant="default" className="gap-2" onClick={() => window.open(sourceUrl, "_blank")} data-testid="button-tiktok-open">
            <SiTiktok className="w-5 h-5" />
            {isLive ? "Ver en TikTok Live" : "Ver en TikTok"}
          </Button>
          <Button variant="outline" className="gap-2" onClick={() => navigator.clipboard?.writeText(sourceUrl)}>
            <ExternalLink className="w-4 h-4" /> Copiar enlace
          </Button>
        </div>
      </div>
    );
  }

  // Embed regular TikTok video
  const embedUrl = `https://www.tiktok.com/embed/v2/${videoId}`;

  return (
    <>
    <div className="vv-vertical">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
          <div className="flex flex-col items-center gap-3">
            <SiTiktok className="w-12 h-12 text-white animate-pulse" />
            <p className="text-white/70 text-sm">Cargando video de TikTok...</p>
          </div>
        </div>
      )}
      <iframe
        src={embedUrl}
        className="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title="TikTok Video"
        style={{ border: "none" }}
        onLoad={() => setIsLoading(false)}
        onError={() => setEmbedError(true)}
        data-testid="iframe-tiktok-player"
      />
    </div>
      <div className="vv-salir">
        <Button variant="secondary" className="gap-2" onClick={() => window.open(sourceUrl, "_blank")}>
          <ExternalLink className="w-4 h-4" /> TikTok
        </Button>
      </div>
    </>
  );
}

function VideoPlayer({ sourceType, sourceUrl }: { sourceType: string; sourceUrl: string }) {
  if (sourceType === "youtube") {
    return <YouTubePlayer key={sourceUrl} sourceUrl={sourceUrl} />;
  }

  if (sourceType === "restream") {
    return <RestreamPlayer sourceUrl={sourceUrl} />;
  }

  if (sourceType === "hls") {
    return <HlsPlayer sourceUrl={sourceUrl} />;
  }

  if (sourceType === "facebook") {
    return <FacebookPlayer sourceUrl={sourceUrl} />;
  }

  if (sourceType === "tiktok") {
    return <TikTokPlayer sourceUrl={sourceUrl} />;
  }

  if (sourceType === "custom") {
    return (
      <div className="aspect-video w-full rounded-md overflow-hidden bg-black">
        <iframe
          src={sourceUrl}
          className="w-full h-full"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          title="Transmisión en Vivo"
          data-testid="iframe-custom-player"
        />
      </div>
    );
  }

  return null;
}

export default function EnVivo() {
  const info = useTexto("en_vivo_info").texto;
  const { data: config, isLoading, isError, isPaused, refetch } = useLiveStreamConfig();
  const { user } = useAuth();
  const funciones = enOrden(config?.funciones ?? FUNCIONES);

  const isLive = config?.isLive && config?.sourceType !== "radio" && config?.sourceUrl;
  const activeSource = isLive ? config.sourceType : "radio";
  // si ya había llegado, un tropiezo al volver a preguntar no quita el video que se está viendo
  const noLlego = !config && (isError || isPaused);
  // Con la sala de video abierta no se dice que «no hay transmisión» (es la misma consulta que hace la sala).
  const { data: sala } = useLiveRoom("live", "main");
  const salaAbierta = !isLive && !!sala?.isLive;
  const alAire = isLive || salaAbierta;
  const radioEnVivo = !!useRadioEnVivo();
  const radioAparte = (
    <section className="pg-tarjeta" data-testid="card-radio-fallback">
      <h2 className="pg-h2"><Radio aria-hidden="true" /> Mientras tanto, la radio sigue sonando</h2>
      <RadioOnAir compact />
    </section>
  );

  return (
    <Pagina ancho="ancha">
      <Portada
        icono={Tv}
        testId="text-live-title"
        titulo={isLive && config?.title ? <span className="vv-titulo" data-no-traducir>{config.title}</span> : <>Pantalla <span>grande</span></>}
        texto={alAire ? "Estamos transmitiendo en vivo. Conéctate ahora y sé parte de este momento especial." : info}
      >
        {!noLlego && !isLoading && (
          <>
            <span className="vv-estado">
              <span className="vv-punto" data-vivo={alAire || radioEnVivo ? "" : undefined} aria-hidden="true" />
              <span data-testid="badge-live-status">{alAire || radioEnVivo ? "En vivo ahora" : "Radio 24/7 activa"}</span>
            </span>
            {isLive && <span className="vv-estado">{getSourceIcon(activeSource)}<span>{getSourceLabel(activeSource)}</span></span>}
          </>
        )}
      </Portada>

      <div className="vv-columnas">
        <div className="vv-columna">
          {isLoading ? (
            <div className="vv-pantalla">
              <div className="vv-cargando">
                <Signal className="w-8 h-8 animate-pulse" aria-hidden="true" />
                <p>Conectando...</p>
              </div>
            </div>
          ) : noLlego ? (
            <NoLlego alIntentar={refetch} />
          ) : isLive ? (
            <div className="vv-pantalla">
              <VideoPlayer sourceType={config.sourceType} sourceUrl={config.sourceUrl} />
            </div>
          ) : !salaAbierta ? (
            <RadioOnAir />
          ) : !user && (
            <div className="pg-vacio" data-testid="sala-abierta-visita">
              <i aria-hidden="true"><Video /></i>
              <b>Hay una sala de video abierta</b>
              <p>Entra con tu cuenta para unirte.</p>
              <Link href={loginUrl("/en-vivo")} className="pg-boton">Entrar</Link>
            </div>
          )}

          {/* Radio de respaldo cuando hay video en vivo */}
          {isLive && config?.radioUrl && radioAparte}

          {/* Sala de transmisión (Jitsi) */}
          {user && (
            <LiveRoom
              context="live"
              contextId="main"
              roomTitle="Transmisión en Vivo - Culto"
              canManage={isTeacherOrAdminRole(user.role)}
              userName={user.displayName || user.username}
              userEmail={user.email}
              startLabel="Iniciar transmisión en vivo"
              joinLabel="Unirse a la transmisión"
              startDescription="Se creará una sala de video para transmitir un culto, reunión o evento en vivo. Todos los usuarios recibirán una notificación automática."
            />
          )}
          {salaAbierta && radioAparte}
        </div>

        <div className="vv-columna">
          {funciones.length > 0 && (
            <section className="pg-tarjeta" data-testid="card-schedule">
              <h2 className="pg-h2"><Calendar aria-hidden="true" /> Funciones <span className="pg-chip vv-semanal">Semanal</span></h2>
              <div className="vv-horario">
                {funciones.map((f, i) => (
                  <div key={i} data-testid={`schedule-${i}`}>
                    <p className="vv-hora">{horaFuncion(f.hora)}</p>
                    <div>
                      <b>{f.nombre}</b>
                      <small>{f.que && <><span>{f.que}</span> · </>}<span>{f.dia}</span></small>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="pg-tarjeta" data-testid="card-connect-info">
            <h2 className="pg-h2"><Music aria-hidden="true" /> Cómo conectarte</h2>
            <div className="vv-como">
              <div>
                <Radio aria-hidden="true" />
                <p><span>Radio 24/7:</span> música cristiana, predicaciones y enseñanzas las 24 horas.</p>
              </div>
              <div>
                <Video aria-hidden="true" />
                <p><span>En vivo:</span> cultos, reuniones y eventos transmitidos en tiempo real.</p>
              </div>
              <div>
                <Mic aria-hidden="true" />
                <p><span>Interactivo:</span> participa con nosotros desde cualquier lugar del mundo.</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Pagina>
  );
}
