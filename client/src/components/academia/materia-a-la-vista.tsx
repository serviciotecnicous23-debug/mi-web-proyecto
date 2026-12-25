// Una materia a la vista (22-dic-2026, pedido de Luis: «que se vea la información esencial de las materias, dónde
// inscribirse, el recurso que lleve»): su resumen, lo que se aprende, sus lecciones, sus recursos y su botón, sin salir
// de la página. La usan el salón (la materia que toca), el plan de estudios (plan/fila-materia.tsx) y la inscripción.
import { useId, useState, type ReactNode } from "react";
import { Link } from "wouter";
import {
  BookOpen, CheckCircle2, ChevronDown, Circle, Clock, FileText, Headphones, Lock, PlayCircle, Star, Video,
} from "lucide-react";
import type { MateriaDetalle, MateriaResumen } from "@shared/academia-base";
import { esLeccionPublica } from "@shared/academia-base";
import { FotoActor, useCompanero } from "@/components/academia/actor";
import { companeroActivo } from "@/components/practicas/companero";
import "./campus.css";

/** Un personaje que dice qué hacer ahora. Solo guía: nada depende de tocarlo. */
export function GuiaDice({ children, testId = "guia-dice" }: { children: ReactNode; testId?: string }) {
  const companero = useCompanero();
  const [con] = useState(companeroActivo);
  return (
    <div className="campus-dice" data-testid={testId}>
      <FotoActor id={con ? companero : "bernabe"} tam={42} pose="feliz" />
      <p>{children}</p>
    </div>
  );
}

/** Una parte de la materia con su título. `plegable`: en el teléfono empieza cerrada, para que las materias queden cerca. */
function Parte({ titulo, plegable = false, testId, guia, children }: { titulo: string; plegable?: boolean; testId: string; guia?: string; children: ReactNode }) {
  const [abierta, setAbierta] = useState(() => !plegable || window.matchMedia("(min-width: 900px)").matches);
  const id = useId();
  return (
    <div data-testid={testId} data-guia={guia}>
      {plegable ? (
        <button type="button" className="campus-subtitulo campus-plegable" aria-expanded={abierta} aria-controls={id} onClick={() => setAbierta((a) => !a)}>
          <span>{titulo}</span> <ChevronDown className={abierta ? "rotate-180" : ""} aria-hidden />
        </button>
      ) : (
        <p className="campus-subtitulo">{titulo}</p>
      )}
      <div id={id} hidden={!abierta}>{children}</div>
    </div>
  );
}

/** «4 lecciones»: el número y la palabra van aparte para que la palabra se traduzca. */
const cuantos = (n: number, uno: string, varios: string) => <>{n} {n === 1 ? uno : varios}</>;

/** Lo que trae, de un vistazo: lecciones, minutos, voz, videos y lecturas. `d` llega después y suma lo suyo. */
export function DatosMateria({ m, d }: { m?: MateriaResumen | null; d?: MateriaDetalle | null }) {
  const lecciones = d?.materia.lecciones.length ?? m?.lecciones ?? 0;
  const minutos = m?.minutos ?? d?.materia.lecciones.reduce((a, l) => a + l.minutos, 0) ?? 0;
  const recursos = d?.materia.silabo?.recursos ?? [];
  const videos = recursos.filter((r) => r.tipo === "video").length;
  const lecturas = recursos.filter((r) => r.tipo === "lectura" || r.tipo === "guia").length;
  return (
    <ul className="campus-datos" data-testid="materia-datos">
      {lecciones > 0 && <li><BookOpen aria-hidden /> <span>{cuantos(lecciones, "lección", "lecciones")}</span></li>}
      {minutos > 0 && <li><Clock aria-hidden /> <span>{`${minutos} min`}</span></li>}
      {!!d?.materia.lecciones.some((l) => l.escuchar) && <li><Headphones aria-hidden /> <span>Con voz</span></li>}
      {videos > 0 && <li><Video aria-hidden /> <span>{cuantos(videos, "video", "videos")}</span></li>}
      {lecturas > 0 && <li><FileText aria-hidden /> <span>{cuantos(lecturas, "lectura", "lecturas")}</span></li>}
    </ul>
  );
}

/** «Lo que vas a aprender»: los objetivos de la materia. */
export function LoQueAprendes({ d, max = 9, titulo = "Lo que vas a aprender", plegable }: { d: MateriaDetalle; max?: number; titulo?: string; plegable?: boolean }) {
  const objetivos = d.materia.silabo?.objetivos ?? [];
  if (!objetivos.length) return null;
  return (
    <Parte titulo={titulo} plegable={plegable} testId="materia-objetivos">
      <ul className="mt-2 space-y-1.5">
        {objetivos.slice(0, max).map((o) => (
          <li key={o.id} className="flex items-start gap-2 text-sm leading-snug">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-ac-bien-b" aria-hidden />
            <span>{o.texto}</span>
          </li>
        ))}
      </ul>
    </Parte>
  );
}

/**
 * Las lecciones, cada una con su lugar: terminada, la que toca o por hacer. Se abre tocándola. Con `corta`, solo las
 * cercanas a la que toca (en una materia de nueve lecciones, la lista entera taparía lo demás) y un botón para verlas todas.
 */
export function LeccionesALaVista({ d, corta = false, conToca = true, practica = -1, plegable }: {
  d: MateriaDetalle;
  corta?: boolean;
  /** false: antes toca otra cosa (una práctica, el versículo). */
  conToca?: boolean;
  /** El lugar de la lección terminada a la que le falta su práctica (−1: ninguna). */
  practica?: number;
  plegable?: boolean;
}) {
  const [todas, setTodas] = useState(false);
  const lista = d.materia.lecciones;
  const actual = lista.findIndex((l) => !l.completada);
  const cerca = practica >= 0 ? practica : actual < 0 ? lista.length : actual;
  const cabe = 5;
  const desde = !corta || todas || lista.length <= cabe ? 0 : Math.min(Math.max(0, cerca - 1), lista.length - (cabe - 1));
  const visibles = !corta || todas || lista.length <= cabe ? lista : lista.slice(desde, desde + cabe - 1);
  const hechas = lista.filter((l) => l.completada).length;
  return (
    <Parte titulo={d.inscrita ? (hechas ? "Lo que llevas y lo que te falta" : "Tus lecciones") : "Las lecciones"} plegable={plegable} testId="materia-lecciones" guia="lecciones">
      <ol className="campus-lecciones" start={desde + 1}>
        {visibles.map((l, k) => {
          const i = desde + k;
          const toca = conToca && !!d.inscrita && i === actual;
          const abre = d.materia.disponible && (!!d.inscrita || d.docente || esLeccionPublica(d.materia.nivel, i));
          const cuerpo = (
            <>
              {l.completada ? (
                <CheckCircle2 className="text-ac-bien-b" aria-label="Terminada" />
              ) : toca ? (
                <PlayCircle className="text-ac-pri-texto" aria-hidden />
              ) : abre ? (
                <Circle className="text-muted-foreground" aria-hidden />
              ) : (
                <Lock className="text-muted-foreground" aria-label="Se abre al inscribirte" />
              )}
              <span className="flex-1 min-w-0"><span>{i + 1}.</span> <span>{l.titulo}</span></span>
              {toca ? (
                <span className="campus-toca">Te toca</span>
              ) : i === practica ? (
                <span className="campus-toca">Falta su práctica</span>
              ) : (
                <span className="campus-min">{`${l.minutos} min`}</span>
              )}
            </>
          );
          return (
            <li key={l.id} data-toca={toca || i === practica || undefined} data-hecha={l.completada || undefined}>
              {abre ? <Link href={`/academia/leccion/${l.id}`}>{cuerpo}</Link> : <span>{cuerpo}</span>}
            </li>
          );
        })}
      </ol>
      {corta && lista.length > cabe && (
        <button type="button" className="campus-mas" onClick={() => setTodas((t) => !t)} aria-expanded={todas} data-testid="materia-ver-lecciones">
          {todas ? "Ver menos" : `Ver las ${lista.length} lecciones`}
          <ChevronDown className={todas ? "rotate-180" : ""} aria-hidden />
        </button>
      )}
    </Parte>
  );
}

const ICONO_RECURSO = { video: Video, audio: Headphones, lectura: BookOpen, guia: FileText } as const;
const NOMBRE_RECURSO = { video: "Video", audio: "Audio", lectura: "Lectura", guia: "Guía" } as const;

/** Los recursos que acompañan la materia y su versículo de memoria (se abren desde la materia). */
export function RecursosALaVista({ d, plegable }: { d: MateriaDetalle; plegable?: boolean }) {
  const recursos = d.materia.silabo?.recursos ?? [];
  if (!recursos.length && !d.materia.memoria) return null;
  return (
    <Parte titulo="Con qué vas a estudiar" plegable={plegable} testId="materia-recursos">
      <ul className="mt-2 space-y-1.5 text-sm leading-snug">
        {recursos.map((r) => {
          const I = ICONO_RECURSO[r.tipo];
          return (
            <li key={r.tipo + r.titulo} className="flex items-start gap-2">
              <I className="w-4 h-4 mt-0.5 shrink-0 text-ac-pri-texto" aria-hidden />
              <span>
                <span className="font-semibold">{NOMBRE_RECURSO[r.tipo]}</span>: <span>{r.titulo}</span>
              </span>
            </li>
          );
        })}
        {d.materia.memoria && (
          <li className="flex items-start gap-2">
            <Star className="w-4 h-4 mt-0.5 shrink-0 text-ac-pri-texto" aria-hidden />
            <span>
              <span className="font-semibold">Versículo de memoria</span>: <span>{d.materia.memoria}</span>
            </span>
          </li>
        )}
      </ul>
    </Parte>
  );
}
