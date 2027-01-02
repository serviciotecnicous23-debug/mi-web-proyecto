// Radio → La radio (25-dic-2026): lo que suena ahora mismo, cuántas personas escuchan, lo que sigue, lo que acaba de sonar y la
// programación de hoy. La música y las cuñas se cambian en el panel propio de la radio (AzuraCast), a un toque.
import { useEffect, useState } from "react";
import { BarChart3, CalendarClock, ExternalLink, Headphones, History, MessageCircle, Mic, Music, NotebookPen, Radio, Share2, SkipForward, SlidersHorizontal } from "lucide-react";
import { Link } from "wouter";
import { Cargando } from "@/components/admin/campos";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { useToast } from "@/hooks/use-toast";
import { DEFAULT_AZURACAST_STATION_URL, LEGACY_AZURACAST_BASE_URL, RADIO_OFFICIAL_URL, RADIO_TIMEZONE, RADIO_WEEKLY_SCHEDULE, diaDeRadio, getRadioNow } from "@shared/radio";
import { reloj, type RadioAhora, type Sono } from "@shared/radio-ahora";
import { horaFuncion } from "@shared/en-vivo";
import { useHorarioDeRadio, useRadioAhora } from "./api-radio";
import "./radio.css";

/** «6:41 PM», como están escritas las horas de la programación. */
const HORA = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

export function PanelLaRadio() {
  const { data, error, isLoading, refetch, isFetching } = useRadioAhora();
  const { toast } = useToast();
  const compartir = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "Avivando el Fuego Radio", url: RADIO_OFFICIAL_URL });
      else {
        await navigator.clipboard.writeText(RADIO_OFFICIAL_URL);
        toast({ title: "Enlace copiado", description: "Pégalo donde quieras compartir la radio." });
      }
    } catch { /* cerró la hoja de compartir */ }
  };
  return (
    <section className="pa pa-sitio space-y-3" aria-label="La radio" data-testid="panel-radio">
      <header className="ps-parte">
        <i aria-hidden="true"><Radio /></i>
        <div>
          <h2>La radio</h2>
          <p>{data ? (data.alAire ? `Al aire · ${data.escuchan === 0 ? "nadie escucha ahora mismo" : data.escuchan === 1 ? "1 persona escucha" : `${data.escuchan} personas escuchan`}` : "No está sonando") : isLoading ? "Conectando…" : "No contesta"}</p>
        </div>
        <button type="button" className="ps-suave px-3!" onClick={() => void compartir()} aria-label="Compartir la radio"><Share2 aria-hidden="true" /><span className="max-sm:hidden">Compartir</span></button>
        <Link href="/radio" className="ps-boton px-3.5!" data-testid="radio-escuchar"><Headphones aria-hidden="true" /> Oír</Link>
      </header>

      {isLoading ? <Cargando que="la radio" /> : !data ? (
        <div className="ps-tarjeta rd-falla" role="alert" data-testid="radio-no-contesta">
          <p><b>La radio no contesta</b>{error?.message ?? ""} Si al oírla tampoco suena, míralo en su panel.</p>
          <button type="button" className="ps-suave" disabled={isFetching} onClick={() => void refetch()}>Probar otra vez</button>
        </div>
      ) : <Sonando radio={data} />}

      <div className="ps-tarjeta" data-testid="radio-programa">
        <TituloCuenta icono={Mic}>Tu programa en vivo</TituloCuenta>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <a href={`${DEFAULT_AZURACAST_STATION_URL}/dj`} target="_blank" rel="noopener noreferrer" className="ps-boton h-11! px-2!" data-testid="radio-cabina"><Mic aria-hidden="true" className="max-sm:hidden" /> La Cabina</a>
          <Link href="/cabina/guion" className="ps-suave h-11! px-2!" data-testid="radio-guion"><NotebookPen aria-hidden="true" className="max-sm:hidden" /> Guion</Link>
          <Link href="/cabina/mensajes" className="ps-suave h-11! px-2!" data-testid="radio-mensajes"><MessageCircle aria-hidden="true" className="max-sm:hidden" /> Mensajes</Link>
          <Link href="/cabina/reportes" className="ps-suave h-11! px-2!" data-testid="radio-reportes"><BarChart3 aria-hidden="true" className="max-sm:hidden" /> Reportes</Link>
        </div>
      </div>

      <div className="rd-dos">
        {data?.sonaron.length ? <Sonaron canciones={data.sonaron} /> : null}
        <Programacion />
      </div>

      <div className="ps-tarjeta rd-panel">
        <div>
          <b>Cambiar la música</b>
          <p>Las canciones, las listas, las cuñas y los horarios se cambian en el panel propio de la radio. Pide su clave, que es distinta de la de esta página.</p>
        </div>
        <a href={LEGACY_AZURACAST_BASE_URL} target="_blank" rel="noopener noreferrer" className="ps-suave" data-testid="radio-su-panel"><SlidersHorizontal aria-hidden="true" /> Abrir su panel <ExternalLink aria-hidden="true" /></a>
      </div>
    </section>
  );
}

const Tapa = ({ c, grande }: { c: { foto: string | null }; grande?: boolean }) => (c.foto ? <img src={c.foto} alt="" loading="lazy" className="rd-tapa" data-grande={grande || undefined} /> : <span className="rd-tapa" data-grande={grande || undefined} aria-hidden="true"><Music /></span>);

function Sonando({ radio: { ahora, sigue, directo, alAire } }: { radio: RadioAhora }) {
  // el reloj de la canción camina aquí, entre una consulta y la otra
  const [, tic] = useState(0);
  useEffect(() => {
    const cada = window.setInterval(() => tic((n) => n + 1), 1000);
    return () => window.clearInterval(cada);
  }, []);
  if (!ahora || !alAire) return <div className="ps-tarjeta rd-falla" role="alert"><p><b>No está sonando nada</b>Mira en el panel de la radio si está encendida.</p></div>;
  const van = Math.max(0, (Date.now() - new Date(ahora.cuando).getTime()) / 1000);
  const llega = ahora.dura > 0 ? Math.min(van, ahora.dura) : van;
  return (
    <div className="ps-tarjeta rd-ahora" data-testid="radio-ahora">
      <Tapa c={ahora} grande />
      <div>
        <small>{directo ? <><Mic aria-hidden="true" />{`En directo: ${directo}`}</> : <><i aria-hidden="true" />Suena ahora</>}</small>
        <b>{ahora.titulo}</b>
        {ahora.autor && <p>{ahora.autor}</p>}
        {ahora.lista && !directo && <em>{ahora.lista}</em>}
      </div>
      {ahora.dura > 0 && !directo && (
        <div className="rd-avance" aria-hidden="true">
          <span><i style={{ width: `${(llega / ahora.dura) * 100}%` }} /></span>
          <p><span>{reloj(llega)}</span><span>{reloj(ahora.dura)}</span></p>
        </div>
      )}
      {sigue && !directo && <p className="rd-sigue"><SkipForward aria-hidden="true" /><span><b>Sigue: </b>{[sigue.titulo, sigue.autor].filter(Boolean).join(" · ")}</span></p>}
    </div>
  );
}

function Sonaron({ canciones }: { canciones: Sono[] }) {
  const [todas, setTodas] = useState(false);
  const lista = todas ? canciones : canciones.slice(0, 5);
  return (
    <div className="ps-tarjeta" data-testid="radio-sonaron">
      <TituloCuenta icono={History}>Acaba de sonar</TituloCuenta>
      <ul className="rd-lista">
        {lista.map((c) => (
          <li key={c.cuando}>
            <time dateTime={c.cuando}>{HORA.format(new Date(c.cuando))}</time>
            <span><b>{c.titulo}</b><small>{[c.autor, c.lista].filter(Boolean).join(" · ")}</small></span>
          </li>
        ))}
      </ul>
      {canciones.length > lista.length && <button type="button" className="ps-suave mt-2 w-full" onClick={() => setTodas(true)}>{`Ver las ${canciones.length}`}</button>}
    </div>
  );
}

/** Lo que toca hoy en la radio, con lo de ahora marcado: el horario de AzuraCast o, si no contesta, la copia que guarda la web. */
function Programacion() {
  const { data, isLoading } = useHorarioDeRadio(diaDeRadio());
  if (isLoading) return null;
  const programas = data ?? RADIO_WEEKLY_SCHEDULE;
  const { current } = getRadioNow(new Date(), RADIO_TIMEZONE, programas);
  if (!programas.length) return null;
  return (
    <div className="ps-tarjeta" data-testid="radio-programacion">
      <TituloCuenta icono={CalendarClock} nota={data ? "Hora de Texas" : "La de costumbre, hora de Texas"}>La programación de hoy</TituloCuenta>
      <ul className="rd-lista">
        {programas.map((p) => (
          <li key={p.id} data-ahora={p.id === current?.id || undefined}>
            <time>{horaFuncion(p.start)}</time>
            <span><b>{p.title}</b><small>{p.id === current?.id ? `Ahora · hasta las ${horaFuncion(p.end)}` : p.summary}</small></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
