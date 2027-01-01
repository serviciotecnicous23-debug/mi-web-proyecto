export type RadioProgram = {
  id: string;
  title: string;
  days: number[];
  start: string;
  end: string;
  summary: string;
};

export type RadioStationPayload = {
  name: string;
  slogan: string;
  timezone: string;
  streamUrl: string;
  /** Mismo directo a 64 kbps (AAC+) para quien quiere ahorrar datos. */
  lightStreamUrl: string | null;
  /** HLS adaptativo (48/96/192 kbps): la calidad se ajusta sola a la conexión. */
  hlsUrl: string | null;
  metadataUrl: string;
  isConfigured: boolean;
  updatedAt: string;
  provider: {
    name: string;
    stationUrl: string;
    streamUrl: string;
    metadataUrl: string;
    isPrimary: boolean;
  };
  liveOverride: {
    isLive: boolean;
    sourceType: string;
    sourceUrl: string;
    title: string;
  };
  now: {
    current: RadioProgram | null;
    next: RadioProgram | null;
  };
  schedule: RadioProgram[];
};

export const RADIO_TIMEZONE = "America/Chicago";

// La radio tiene enlace propio: es una casa aparte (lleva al ministerio, pero no es una
// página del ministerio). Lo que se comparte de la radio usa RADIO_OFFICIAL_URL, que abre su
// página pública en AzuraCast. La dirección técnica anterior (sslip.io) sigue funcionando.
export const RADIO_OFFICIAL_URL = "https://radio.ministerioavivandoelfuego.com";
export const DEFAULT_AZURACAST_BASE_URL = RADIO_OFFICIAL_URL;
/** Dirección técnica de antes: queda de respaldo para enlaces viejos y la app. */
export const LEGACY_AZURACAST_BASE_URL = "https://40.160.2.176.sslip.io";

// Identificador (shortcode) de la estacion en AzuraCast. Fuente unica: todo se deriva de aqui.
export const AZURACAST_STATION_SHORTCODE = "avivando_el_fuego";

export const DEFAULT_AZURACAST_STATION_URL = `${DEFAULT_AZURACAST_BASE_URL}/public/${AZURACAST_STATION_SHORTCODE}`;

export const DEFAULT_AZURACAST_STREAM_URL = `${DEFAULT_AZURACAST_BASE_URL}/listen/${AZURACAST_STATION_SHORTCODE}/radio.mp3`;

// "Ahorra datos": el mismo directo a 64 kbps AAC+ (un tercio del consumo del normal).
export const DEFAULT_AZURACAST_LIGHT_STREAM_URL = `${DEFAULT_AZURACAST_BASE_URL}/listen/${AZURACAST_STATION_SHORTCODE}/ligero.aac`;

// HLS adaptativo de AzuraCast: el reproductor elige 48, 96 o 192 kbps según la conexión.
export const DEFAULT_AZURACAST_HLS_URL = `${DEFAULT_AZURACAST_BASE_URL}/hls/${AZURACAST_STATION_SHORTCODE}/live.m3u8`;

export const DEFAULT_AZURACAST_METADATA_URL = `${DEFAULT_AZURACAST_BASE_URL}/api/nowplaying`;

// Logo/branding de la radio servido por AzuraCast.
export const DEFAULT_AZURACAST_LOGO_URL = `${DEFAULT_AZURACAST_BASE_URL}/static/uploads/${AZURACAST_STATION_SHORTCODE}/radio-logo-woodfire-20260520.jpg`;

// URL publica de NUESTRA propia web (despliegue en Render). Es el centro de la experiencia:
// se usa para instalar la PWA, compartir y generar el QR.
export const PUBLIC_SITE_RADIO_URL = "https://ministerioavivandoelfuego.com/radio";

export const LEGACY_PUBLIC_RADIO_STREAM =
  "https://upload.wikimedia.org/wikipedia/commons/8/82/God_of_Our_Fathers_-_Concert_Band_-_United_States_Air_Force_Heritage_of_America_Band.mp3";

export const DEFAULT_PUBLIC_RADIO_STREAM =
  DEFAULT_AZURACAST_STREAM_URL;

// Las listas con horario en AzuraCast, con su nombre bien escrito y para qué son.
const ADORACION = { title: "Adoración y ministración continua", summary: "Para orar, descansar y buscar a Dios." };
const ALABANZA = { title: "Alabanza y coros renovados", summary: "Coros de gozo y celebración para levantar la fe." };
const PREDICAS = { title: "Prédicas programadas", summary: "Un bloque de enseñanza, separado de los demás." };
const LISTAS: Record<string, { title: string; summary: string }> = {
  "Adoracion y ministracion continua": ADORACION,
  "Alabanza y coros renovados": ALABANZA,
  "Predicas programadas separadas": PREDICAS,
};

const todosLosDias = (start: string, end: string, lista: { title: string; summary: string }): RadioProgram => ({ id: start, days: [0, 1, 2, 3, 4, 5, 6], start, end, ...lista });
/** Copia del horario de AzuraCast (31-dic-2026), para cuando la radio no contesta. */
export const RADIO_WEEKLY_SCHEDULE: RadioProgram[] = [
  todosLosDias("00:00", "05:00", ADORACION),
  todosLosDias("05:00", "06:00", PREDICAS),
  todosLosDias("06:00", "10:00", ALABANZA),
  todosLosDias("10:00", "13:00", ADORACION),
  todosLosDias("13:00", "14:00", PREDICAS),
  todosLosDias("14:00", "16:00", ALABANZA),
  todosLosDias("16:00", "18:00", ADORACION),
  todosLosDias("18:00", "21:00", ALABANZA),
  todosLosDias("21:00", "22:00", PREDICAS),
  todosLosDias("22:00", "00:00", ADORACION),
];

function timeToMinutes(time: string): number {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function getTimeInZone(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const weekdayText = parts.find((part) => part.type === "weekday")?.value ?? "Sun";
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const hourText = parts.find((part) => part.type === "hour")?.value ?? "0";
  const minuteText = parts.find((part) => part.type === "minute")?.value ?? "0";
  const hour = Number(hourText) === 24 ? 0 : Number(hourText);

  return {
    weekday: weekdayMap[weekdayText] ?? 0,
    minutes: hour * 60 + Number(minuteText),
  };
}

const formatoDia = new Intl.DateTimeFormat("en-CA", { timeZone: RADIO_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" });
/** El día que es en la radio (hora de Texas), como AAAA-MM-DD. */
export const diaDeRadio = (date = new Date()) => formatoDia.format(date);

/** La programación de un día, de la respuesta pública de AzuraCast (`/schedule?now=AAAA-MM-DD`, que trae ese día y el siguiente). */
export function leerHorario(d: any, dia: string): RadioProgram[] {
  if (!Array.isArray(d)) throw new Error("La radio no dio su programación.");
  const hora = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  return d
    // (uno que empezó anoche y sigue de madrugada también es de hoy)
    .filter((x) => diaDeRadio(new Date(x.start_timestamp * 1000)) <= dia)
    .map((x) => {
      const start = getTimeInZone(new Date(x.start_timestamp * 1000), RADIO_TIMEZONE);
      const end = getTimeInZone(new Date(x.end_timestamp * 1000), RADIO_TIMEZONE).minutes;
      const nombre = String(x.title || x.name || "").trim();
      return {
        id: `${x.id}-${x.start_timestamp}`,
        ...(LISTAS[nombre] ?? { title: nombre, summary: "" }),
        days: [start.weekday],
        start: hora(start.minutes),
        // AzuraCast acaba cada bloque un minuto antes de la hora (15:59)
        end: hora(end % 60 === 59 ? (end + 1) % 1440 : end),
      };
    });
}

function programIsActive(program: RadioProgram, weekday: number, minutes: number): boolean {
  const start = timeToMinutes(program.start);
  const end = timeToMinutes(program.end);

  if (start < end) {
    return program.days.includes(weekday) && minutes >= start && minutes < end;
  }

  return (
    (program.days.includes(weekday) && minutes >= start) ||
    (program.days.includes((weekday + 6) % 7) && minutes < end)
  );
}

export function getRadioNow(
  date = new Date(),
  timezone = RADIO_TIMEZONE,
  schedule = RADIO_WEEKLY_SCHEDULE,
) {
  const { weekday, minutes } = getTimeInZone(date, timezone);
  const current = schedule.find((program) => programIsActive(program, weekday, minutes)) ?? null;

  let next: RadioProgram | null = null;
  let nearestDelta = Number.POSITIVE_INFINITY;

  for (const program of schedule) {
    const start = timeToMinutes(program.start);
    for (const day of program.days) {
      let delta = ((day - weekday + 7) % 7) * 1440 + start - minutes;
      if (delta <= 0) delta += 7 * 1440;
      if (delta < nearestDelta) {
        nearestDelta = delta;
        next = program;
      }
    }
  }

  return { current, next };
}
