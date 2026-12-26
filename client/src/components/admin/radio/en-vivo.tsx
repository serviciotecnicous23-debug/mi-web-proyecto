// Radio → En vivo (25-dic-2026): poner la transmisión en la página pegando su enlace (se ve de qué plataforma es antes de
// salir), avisarles a los miembros, terminarla y cambiar el horario de la semana.
import { useEffect, useState } from "react";
import { BellRing, CalendarDays, Check, ClipboardPaste, ExternalLink, Link2, Loader2, Pencil, Play, Plus, Radio, Square, Trash2, TriangleAlert, Video } from "lucide-react";
import { SiFacebook, SiTiktok, SiYoutube } from "react-icons/si";
import { Link } from "wouter";
import { Switch } from "@/components/ui/switch";
import { Campo, Cargando, Elegir, Linea } from "@/components/admin/campos";
import { useAlcance } from "@/components/admin/comunidad/api-comunidad";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import type { Confirmacion } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { DIAS_FUNCION, MAX_FUNCIONES, enOrden, enlaceLimpio, fuenteDe, horaFuncion, videoDeYoutube, type EnVivo, type Fuente, type Funcion } from "@shared/en-vivo";
import { useCambiarEnVivo, useEnVivo } from "./api-radio";
import "./radio.css";

const NOMBRES: Record<Fuente, string> = { youtube: "YouTube", facebook: "Facebook", tiktok: "TikTok", restream: "Restream", hls: "Señal directa", custom: "Otra página", radio: "La radio" };
const DibujoFuente = ({ fuente }: { fuente: Fuente }) => (fuente === "youtube" ? <SiYoutube aria-hidden="true" color="#e62117" /> : fuente === "facebook" ? <SiFacebook aria-hidden="true" color="#1877f2" /> : fuente === "tiktok" ? <SiTiktok aria-hidden="true" /> : <Video aria-hidden="true" />);
/** Cuánto lleva encendida. */
function lleva(desde: string): { texto: string; horas: number } {
  const minutos = Math.max(0, Math.floor((Date.now() - new Date(desde).getTime()) / 60_000));
  const horas = minutos / 60;
  const n = (x: number, uno: string, varios: string) => `${x} ${x === 1 ? uno : varios}`;
  return { horas, texto: minutos < 60 ? n(minutos, "minuto", "minutos") : horas < 48 ? n(Math.floor(horas), "hora", "horas") : n(Math.floor(horas / 24), "día", "días") };
}

export function PanelEnVivo({ confirmar }: { confirmar: (c: Confirmacion) => void }) {
  const { data, isLoading, error, refetch } = useEnVivo();
  return (
    <section className="pa pa-sitio space-y-3" aria-label="En vivo" data-testid="panel-en-vivo">
      <header className="ps-parte">
        <i aria-hidden="true"><Video /></i>
        <div>
          <h2>En vivo</h2>
          <p>{!data ? "Cargando…" : data.isLive ? `Transmitiendo por ${NOMBRES[data.sourceType]}` : "La página enseña la radio"}</p>
        </div>
        <Link href="/en-vivo" className="ps-suave px-3!" data-testid="en-vivo-ver"><ExternalLink aria-hidden="true" /> Ver</Link>
      </header>
      {isLoading ? <Cargando que="la transmisión" /> : !data ? (
        <div className="ps-tarjeta rd-falla" role="alert"><p><b>No se pudo cargar</b>{error?.message}</p><button type="button" className="ps-suave" onClick={() => void refetch()}>Probar otra vez</button></div>
      ) : (
        <div className="rd-dos">
          {data.isLive ? <AlAire key={data.sourceUrl} config={data} confirmar={confirmar} /> : <Salir confirmar={confirmar} />}
          <Horario key={JSON.stringify(data.funciones)} guardado={data.funciones} />
        </div>
      )}
    </section>
  );
}

/** Cómo se ve el enlace: la plataforma y, si es de YouTube, la foto del video (para no equivocarse de enlace). */
function Muestra({ url }: { url: string }) {
  const video = videoDeYoutube(url);
  const fuente = fuenteDe(url);
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="rd-muestra" data-testid="en-vivo-muestra">
      {video && <img src={`https://i.ytimg.com/vi/${video}/hqdefault.jpg`} alt="La portada del video" />}
      <span><DibujoFuente fuente={fuente} /><b>{NOMBRES[fuente]}</b><small>{fuente === "custom" ? "Puede que no se vea dentro de la página: pruébalo" : "Tócalo para ver que sea el tuyo"}</small><ExternalLink aria-hidden="true" /></span>
    </a>
  );
}

function Salir({ confirmar }: { confirmar: (c: Confirmacion) => void }) {
  const cambiar = useCambiarEnVivo();
  const { data: alcance } = useAlcance();
  const { toast } = useToast();
  const [enlace, setEnlace] = useState("");
  const [titulo, setTitulo] = useState("");
  const [avisar, setAvisar] = useState(true);
  const url = enlaceLimpio(enlace);
  const personas = alcance?.todos.personas ?? 0;
  const pegar = async () => {
    try {
      setEnlace((await navigator.clipboard.readText()).trim());
    } catch {
      toast({ title: "Pégalo con el dedo", description: "Deja el dedo en la casilla y elige «Pegar»." });
    }
  };
  const salir = () => {
    const hacer = () =>
      cambiar.mutate({ sourceUrl: url!, title: titulo.trim(), isLive: true, avisar }, {
        onSuccess: (r) => toast({ title: "Estás en vivo", description: r.personas ? `Les avisamos a ${r.personas === 1 ? "1 persona" : `${r.personas} personas`}.` : "Ya se ve en la página «En vivo»." }),
        onError: (e) => toast({ title: "No se pudo", description: e.message, variant: "destructive" }),
      });
    if (!avisar) return hacer();
    confirmar({ titulo: "¿Salir en vivo y avisar?", detalle: `Les llega ahora mismo a la campana y al teléfono${personas ? ` a ${personas === 1 ? "1 persona" : `${personas} personas`}` : " a los miembros"}. Hazlo cuando la transmisión ya haya empezado.`, boton: "Sí, salir en vivo", tono: "normal", accion: hacer });
  };
  return (
    <div className="ps-tarjeta grid gap-3.5" data-testid="en-vivo-salir">
      <TituloCuenta icono={Play}>Salir en vivo</TituloCuenta>
      {!url && <ol className="rd-pasos"><li>Empieza la transmisión en YouTube, Facebook o TikTok.</li><li>Copia su enlace con el botón de compartir.</li><li>Pégalo aquí.</li></ol>}
      <Campo id="vivo-enlace" nombre="Enlace de la transmisión" ayuda={enlace.trim() && !url ? "Eso no parece un enlace." : undefined}>
        <span className="rd-pegar">
          <Linea id="vivo-enlace" tipo="url" valor={enlace} alCambiar={setEnlace} pista="https://youtube.com/live/…" testId="input-live-url" />
          <button type="button" className="ps-suave h-[46px]!" onClick={() => void pegar()} data-testid="en-vivo-pegar"><ClipboardPaste aria-hidden="true" /> Pegar</button>
        </span>
      </Campo>
      {url && <Muestra url={url} />}
      <Campo id="vivo-titulo" nombre="Título" opcional valor={titulo} tope={90}><Linea id="vivo-titulo" valor={titulo} alCambiar={setTitulo} tope={90} pista="Culto de oración" testId="input-live-title" /></Campo>
      <div className="ca-si">
        <label htmlFor="vivo-avisar"><b>Avisarles a los miembros</b><small>{avisar ? `Les llega a la campana y al teléfono${personas ? ` (${personas} personas)` : ""}.` : "Empieza sin avisar."}</small></label>
        <Switch id="vivo-avisar" checked={avisar} onCheckedChange={setAvisar} data-testid="switch-live-avisar" />
      </div>
      <button type="button" className="ps-boton h-12!" disabled={!url || cambiar.isPending} onClick={salir} data-testid="button-go-live">{cambiar.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : avisar ? <BellRing aria-hidden="true" /> : <Radio aria-hidden="true" />} Salir en vivo</button>
    </div>
  );
}

function AlAire({ config, confirmar }: { config: EnVivo; confirmar: (c: Confirmacion) => void }) {
  const cambiar = useCambiarEnVivo();
  const { toast } = useToast();
  const [titulo, setTitulo] = useState(config.title);
  const [, tic] = useState(0);
  useEffect(() => {
    const cada = window.setInterval(() => tic((n) => n + 1), 30_000);
    return () => window.clearInterval(cada);
  }, []);
  const tiempo = config.desde ? lleva(config.desde) : null;
  const fallo = (e: Error) => toast({ title: "No se pudo", description: e.message, variant: "destructive" });
  return (
    <div className="ps-tarjeta grid gap-3.5" data-testid="en-vivo-al-aire">
      <p className="rd-vivo"><i aria-hidden="true" /><b>En vivo</b>{tiempo && <span>{tiempo.horas < 1 / 60 ? "Acaba de empezar" : `Lleva ${tiempo.texto}`}</span>}</p>
      {tiempo && tiempo.horas >= 12 && <p className="rd-ojo"><TriangleAlert aria-hidden="true" /><span>{`Lleva ${tiempo.texto} encendida. Si ya terminó, apágala: la página vuelve a enseñar la radio.`}</span></p>}
      <Muestra url={config.sourceUrl} />
      <Campo id="vivo-titulo-ahora" nombre="Título" opcional valor={titulo} tope={90}>
        <span className="rd-pegar">
          <Linea id="vivo-titulo-ahora" valor={titulo} alCambiar={setTitulo} tope={90} pista="Culto de oración" testId="input-live-title" />
          {titulo.trim() !== config.title && <button type="button" className="ps-suave h-[46px]!" disabled={cambiar.isPending} onClick={() => cambiar.mutate({ title: titulo.trim() }, { onSuccess: () => toast({ title: "Título cambiado" }), onError: fallo })} data-testid="en-vivo-guardar-titulo"><Check aria-hidden="true" /> Guardar</button>}
        </span>
      </Campo>
      <button type="button" className="ps-suave h-12!" data-tono="mal" disabled={cambiar.isPending} data-testid="button-stop-live"
        onClick={() => confirmar({ titulo: "¿Terminar la transmisión?", detalle: "La página «En vivo» vuelve a enseñar la radio. En YouTube o Facebook se termina aparte.", boton: "Sí, terminar", accion: () => cambiar.mutate({ isLive: false }, { onSuccess: () => toast({ title: "Transmisión terminada", description: "La página vuelve a enseñar la radio." }), onError: fallo }) })}>
        {cambiar.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Square aria-hidden="true" />} Terminar la transmisión
      </button>
    </div>
  );
}

const NUEVA: Funcion = { dia: "Domingo", hora: "10:00", nombre: "", que: "" };

/** Lo que se transmite cada semana: sale en la página «En vivo». */
function Horario({ guardado }: { guardado: readonly Funcion[] }) {
  const cambiar = useCambiarEnVivo();
  const { toast } = useToast();
  const [lista, setLista] = useState<Funcion[]>(() => enOrden(guardado));
  const [abierta, setAbierta] = useState<number | null>(null);
  const cambio = JSON.stringify(lista) !== JSON.stringify(enOrden(guardado));
  const falta = lista.find((f) => f.nombre.trim().length < 3 || !f.hora);
  const poner = (i: number, x: Partial<Funcion>) => setLista((l) => l.map((f, j) => (j === i ? { ...f, ...x } : f)));
  const quitar = (i: number) => {
    setLista((l) => l.filter((_, j) => j !== i));
    setAbierta(null);
  };
  return (
    <div className="ps-tarjeta grid gap-2.5" data-testid="en-vivo-horario">
      <TituloCuenta icono={CalendarDays} nota="Cada semana">El horario</TituloCuenta>
      {!lista.length && <p className="rd-nota">Sin programas: la página «En vivo» no enseña el horario.</p>}
      <ul className="rd-horario">
        {lista.map((f, i) => (
          <li key={i} data-abierta={abierta === i || undefined}>
            <div>
              <time>{f.hora ? horaFuncion(f.hora) : "—"}</time>
              <span><b>{f.nombre || "Programa nuevo"}</b><small>{[f.dia, f.que].filter(Boolean).join(" · ")}</small></span>
              <button type="button" className="ps-redondo" onClick={() => setAbierta(abierta === i ? null : i)} aria-expanded={abierta === i} aria-label={abierta === i ? "Listo" : `Cambiar ${f.nombre || "el programa nuevo"}`} data-testid={`horario-cambiar-${i}`}>{abierta === i ? <Check aria-hidden="true" /> : <Pencil aria-hidden="true" />}</button>
            </div>
            {abierta === i && (
              <div className="grid gap-3">
                <Campo id={`h-nombre-${i}`} nombre="Nombre"><Linea id={`h-nombre-${i}`} valor={f.nombre} alCambiar={(nombre) => poner(i, { nombre })} tope={60} pista="Culto Dominical" testId={`horario-nombre-${i}`} /></Campo>
                <div className="rd-cuando">
                  <Campo id={`h-dia-${i}`} nombre="Día"><Elegir id={`h-dia-${i}`} valor={f.dia} alCambiar={(dia) => poner(i, { dia })} testId={`horario-dia-${i}`}>{DIAS_FUNCION.map((d) => <option key={d}>{d}</option>)}</Elegir></Campo>
                  <Campo id={`h-hora-${i}`} nombre="Hora"><Linea id={`h-hora-${i}`} tipo="time" valor={f.hora} alCambiar={(hora) => poner(i, { hora })} testId={`horario-hora-${i}`} /></Campo>
                </div>
                <Campo id={`h-tipo-${i}`} nombre="Qué es" opcional><Linea id={`h-tipo-${i}`} valor={f.que} alCambiar={(que) => poner(i, { que })} tope={40} pista="Servicio principal" testId={`horario-tipo-${i}`} /></Campo>
                <button type="button" className="ps-suave" data-tono="mal" onClick={() => quitar(i)} data-testid={`horario-quitar-${i}`}><Trash2 aria-hidden="true" /> Quitarlo del horario</button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {lista.length < MAX_FUNCIONES && <button type="button" className="ps-suave" onClick={() => { setLista((l) => [...l, NUEVA]); setAbierta(lista.length); }} data-testid="horario-agregar"><Plus aria-hidden="true" /> Agregar un programa</button>}
      {cambio && (
        <div className="rd-guardar">
          <button type="button" className="ps-suave" onClick={() => { setLista(enOrden(guardado)); setAbierta(null); }}>Dejarlo como estaba</button>
          <button type="button" className="ps-boton" disabled={!!falta || cambiar.isPending} data-testid="horario-guardar"
            onClick={() => cambiar.mutate({ funciones: enOrden(lista) }, { onSuccess: () => toast({ title: "Horario guardado", description: "Ya sale en la página «En vivo»." }), onError: (e) => toast({ title: "No se pudo", description: e.message, variant: "destructive" }) })}>
            {cambiar.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />} Guardar
          </button>
        </div>
      )}
      <p className="rd-nota"><Link2 aria-hidden="true" /> {cambio && falta ? "Escribe el nombre y la hora de cada programa para guardar." : "La hora que escribes es la del ministerio (Texas)."}</p>
    </div>
  );
}
