// Compartir un enlace y guardar una cita en el calendario del teléfono (26-dic-2026): lo usan los eventos y los grupos.
// En Android, «Agregar a mi calendario» abre Google Calendar; en los demás (iPhone, computadora) baja un archivo .ics que el
// teléfono abre solo.

type Avisar = (t: { title: string; description?: string }) => void;

/** Comparte con el menú del teléfono (WhatsApp, mensajes…); si no hay, copia el enlace y lo avisa. */
export async function compartirEnlace({ titulo, texto, url }: { titulo: string; texto: string; url: string }, avisar: Avisar) {
  if (navigator.share) {
    try {
      await navigator.share({ title: titulo, text: texto, url });
      return;
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    avisar({ title: "Enlace copiado", description: "Pégalo donde quieras compartirlo." });
  } catch {
    avisar({ title: "No se pudo copiar el enlace", description: url });
  }
}

const POR_DIRECCION: [string, string][] = [
  ["zoom.", "Zoom"], ["meet.google", "Google Meet"], ["youtu", "YouTube"], ["facebook.", "Facebook"], ["fb.", "Facebook"], ["teams.", "Microsoft Teams"], ["whatsapp.", "WhatsApp"], ["//wa.me/", "WhatsApp"],
];
/** De qué es un enlace de reunión, por su dirección («Zoom», «Google Meet»…), o null si no se sabe. */
export function plataformaDelEnlace(url: string | null | undefined): string | null {
  const u = (url ?? "").toLowerCase();
  return POR_DIRECCION.find(([trozo]) => u.includes(trozo))?.[1] ?? null;
}

/** Una cita para el calendario. `semanal`: se repite cada semana a la misma hora del reloj, también al cambiar la hora. */
export type Cita = { uid: string; titulo: string; detalle: string; lugar: string; empieza: Date; termina: Date; enlace: string; semanal?: boolean };

// en UTC (20261231T013000Z) una cita de una vez; las semanales, con la hora del reloj de quien la guarda (sin zona)
const fechaIcs = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const dos = (n: number) => String(n).padStart(2, "0");
const fechaDelReloj = (d: Date) => `${d.getFullYear()}${dos(d.getMonth() + 1)}${dos(d.getDate())}T${dos(d.getHours())}${dos(d.getMinutes())}00`;
const textoIcs = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Las líneas del archivo no pasan de 75 bytes: las largas siguen en la de abajo, empezando con un espacio. */
function doblar(linea: string): string {
  const bytes = new TextEncoder();
  const partes: string[] = [];
  let actual = "";
  let largo = 0;
  for (const letra of linea) {
    const n = bytes.encode(letra).length;
    if (largo + n > (partes.length ? 74 : 75)) {
      partes.push(actual);
      actual = "";
      largo = 0;
    }
    actual += letra;
    largo += n;
  }
  partes.push(actual);
  return partes.join("\r\n ");
}

// (armado por partes: así el extractor de textos no lo toma por una frase para traducir)
const DOMINIO_UID = "ministerioavivandoelfuego.com";

/** El archivo .ics de la cita (también para las pruebas). */
export function archivoIcs(c: Cita, ahora = new Date()): string {
  const fecha = c.semanal ? fechaDelReloj : fechaIcs;
  const lineas = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ministerio Avivando el Fuego//Calendario//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    [`UID:${c.uid}`, DOMINIO_UID].join("@"), `DTSTAMP:${fechaIcs(ahora)}`, `DTSTART:${fecha(c.empieza)}`, `DTEND:${fecha(c.termina)}`,
    ...(c.semanal ? ["RRULE:FREQ=WEEKLY"] : []),
    `SUMMARY:${textoIcs(c.titulo)}`, `DESCRIPTION:${textoIcs(c.detalle)}`, `LOCATION:${textoIcs(c.lugar)}`, `URL:${c.enlace}`, "END:VEVENT", "END:VCALENDAR",
  ];
  return `${lineas.map(doblar).join("\r\n")}\r\n`;
}

export function guardarEnCalendario(c: Cita) {
  if (/android/i.test(navigator.userAgent)) {
    const fecha = c.semanal ? fechaDelReloj : fechaIcs;
    const q = new URLSearchParams({ action: "TEMPLATE", text: c.titulo, dates: `${fecha(c.empieza)}/${fecha(c.termina)}`, details: c.detalle.slice(0, 1500), location: c.lugar });
    if (c.semanal) q.set("recur", "RRULE:FREQ=WEEKLY");
    window.open(`https://calendar.google.com/calendar/render?${q}`, "_blank", "noopener,noreferrer");
    return;
  }
  const archivo = new Blob([archivoIcs(c)], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(archivo);
  a.download = `${c.titulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 60) || "cita"}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
