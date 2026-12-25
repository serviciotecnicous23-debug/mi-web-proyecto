// Los alumnos en el teléfono (24-dic-2026, pedido de Luis: «que se pueda visualizar súper bien en el teléfono»): el
// tablero con cómo van todos, los tres primeros lugares y un renglón compacto por alumno. En cada renglón: su puesto, su
// foto con el avance de su nivel alrededor y cómo va en la esquina, su puntaje con sus últimas semanas de estudio, y el
// ojito. Todo el renglón abre su seguimiento. A quien necesita algo se le ve el porqué, con «Escribirle» al lado.
import { BookOpen, CheckCircle2, Clock, Eye, Flag, Mail, MessageSquareText, Puzzle, TimerOff, TriangleAlert, type LucideIcon } from "lucide-react";
import { ATAJOS, enCarrera, motivoDe, situacionDe, type AlumnoTabla, type AtajoAlumnos, type ClaveSituacion, type Clasificacion } from "@shared/academia-tabla";
import { hace, numero } from "@/components/academia/seguimiento";
import { FotoConAvance, ICONO_SITUACION, MiniSemanas } from "./graficos-alumno";
import { SIN_BARRA } from "./tira";

const TEJA: Record<AtajoAlumnos, { icono: LucideIcon; s: ClaveSituacion }> = {
  ayuda: { icono: TriangleAlert, s: "atender" },
  "sin-empezar": { icono: BookOpen, s: "sin-empezar" },
  "sin-estudiar": { icono: TimerOff, s: "mirar" },
  dificultad: { icono: Puzzle, s: "mirar" },
  "falta-poco": { icono: Flag, s: "graduado" },
  "al-dia": { icono: CheckCircle2, s: "al-dia" },
};

/** Cuántos van de cada manera, con su color y su icono: tocar uno muestra a esos alumnos (otra vez, a todos). */
export function TableroAlumnos({ alumnos, atajo, alElegir }: { alumnos: AlumnoTabla[]; atajo: AtajoAlumnos | ""; alElegir: (a: AtajoAlumnos | "") => void }) {
  return (
    <div className={`pa-tablero ${SIN_BARRA}`} role="group" aria-label="Ver a los alumnos según cómo van" data-testid="alumnos-atajos">
      {ATAJOS.map((x) => {
        const n = alumnos.filter((a) => x.cumple(a)).length;
        if (!n && atajo !== x.id) return null;
        const { icono: Icono, s } = TEJA[x.id];
        return (
          <button key={x.id} type="button" className="pa-teja" data-s={s} aria-pressed={atajo === x.id} onClick={() => alElegir(atajo === x.id ? "" : x.id)} data-testid={x.id === "ayuda" ? "alumnos-con-alertas" : `atajo-${x.id}`}>
            <i aria-hidden="true"><Icono className="h-[18px] w-[18px]" /></i>
            <b>{numero(n)}</b>
            <span>{x.texto}</span>
          </button>
        );
      })}
    </div>
  );
}

/** La cifra por la que se clasifica: su puntaje o cuánto lleva de su nivel. */
const cifraDe = (a: AlumnoTabla, por: Clasificacion) => (por === "avance" ? `${a.tabla.nivelPct} %` : numero(a.tabla.puntaje));

/** Los tres primeros lugares de la tabla: el primero al centro, más alto. */
export function PodioAlumnos({ primeros, por, alAbrir }: { primeros: AlumnoTabla[]; por: Clasificacion; alAbrir: (id: number) => void }) {
  if (primeros.length < 3) return null;
  return (
    <div className="pa-podio md:hidden" role="group" aria-label="Los tres primeros lugares" data-testid="alumnos-podio">
      <div className="pa-podio-fila">
        {[1, 0, 2].map((i) => {
          const a = primeros[i];
          return (
            <button key={a.userId} type="button" className="pa pa-podio-uno" data-nivel={a.tabla.nivel} onClick={() => alAbrir(a.userId)} aria-label={`Puesto ${i + 1}: ${a.nombre}, ${cifraDe(a, por)}${por === "avance" ? ` del Nivel ${a.tabla.nivel}` : " puntos"}. Ver su seguimiento`}>
              <FotoConAvance nombre={a.nombre} foto={a.tabla.foto} pct={a.tabla.nivelPct} tam={i === 0 ? 62 : 50} situacion={situacionDe(a)} claro />
              <span className="pa-podio-nombre">{a.nombre}</span>
              <span className="pa-podio-nivel">{`Nivel ${a.tabla.nivel}`}</span>
              <span className="pa-grada" data-p={i + 1}>
                <b>{cifraDe(a, por)}</b>
                <span>{`${i + 1}.º lugar`}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** El título de un grupo de la lista: el nivel con su color y cuántos hay. */
export function GrupoAlumnos({ nivel, texto, n }: { nivel: number; texto: string; n: number }) {
  return (
    <li className="pa pa-grupo" data-nivel={nivel || undefined}>
      {nivel > 0 && <i aria-hidden="true">{nivel}</i>}
      <b className="min-w-0 truncate">{texto}</b>
      <span>{numero(n)}</span>
    </li>
  );
}

/** «hace 5 días» en corto, para el renglón: «5 días», «1 mes». */
const haceCorto = (iso: string) => hace(iso).replace("hace un ", "1 ").replace("hace ", "");

/** El renglón de un alumno. `alEscribir`: con permiso, el correo listo (o el mensaje) para quien necesita algo. `enNivel`: está bajo el título de su nivel, que ya lo dice. */
export function FilaAlumno({ a, puesto, por, enNivel, alAbrir, alEscribir, conCorreo }: { a: AlumnoTabla; puesto?: number; por: Clasificacion; enNivel?: boolean; alAbrir: () => void; alEscribir: (() => void) | null; conCorreo: boolean }) {
  const situacion = situacionDe(a);
  const motivo = motivoDe(a);
  const Icono = ICONO_SITUACION[situacion];
  const empezo = enCarrera(a);
  return (
    <li className="pa pa-fila" data-nivel={a.tabla.nivel} data-testid="tarjeta-alumno">
      <button type="button" className="pa-toque" onClick={alAbrir} aria-label={`Ver el seguimiento de ${a.nombre}`} data-testid="alumno-ver" />
      <div className="pa-renglon">
        <span className="pa-puesto">{puesto ? <><span className="sr-only">Puesto </span>{puesto}</> : <span title="Todavía sin puesto: no ha empezado">–</span>}</span>
        <FotoConAvance nombre={a.nombre} foto={a.tabla.foto} pct={a.tabla.nivelPct} situacion={situacion} />
        <span className="pa-quien">
          <span className="pa-nombre">{a.nombre}</span>
          <span className="pa-pie">
            <span className="pa-nivel">{enNivel ? `${numero(a.tabla.puntaje)} puntos` : por === "avance" ? `Nivel ${a.tabla.nivel} · ${numero(a.tabla.puntaje)} pts` : `Nivel ${a.tabla.nivel} · ${a.tabla.nivelPct} %`}</span>
            <span className="pa-ultima" title={`Última vez que estudió: ${hace(a.ultima)}`}>{empezo ? <><Clock aria-hidden="true" /><span className="sr-only">Última vez: </span>{haceCorto(a.ultima)}</> : a.pais}</span>
          </span>
        </span>
        <span className="pa-cifra">
          <b>{empezo ? cifraDe(a, por) : por === "avance" ? "0 %" : "0"}</b>
          <MiniSemanas semanas={a.tabla.semanas} meta={a.tabla.metaSemanal} />
        </span>
        <span className="pa-ojo" aria-hidden="true"><Eye className="h-[19px] w-[19px]" /></span>
      </div>
      {motivo && (
        <div className="pa-aviso" data-s={situacion}>
          <Icono aria-hidden="true" />
          <span>{motivo}</span>
          {alEscribir && (
            <button type="button" className="pa-escribir" onClick={alEscribir} aria-label={`Escribirle a ${a.nombre}`} data-testid={conCorreo ? "alumno-escribir" : "alumno-mensaje"}>
              {conCorreo ? <Mail className="h-3.5 w-3.5" aria-hidden="true" /> : <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />} Escribirle
            </button>
          )}
        </div>
      )}
    </li>
  );
}
