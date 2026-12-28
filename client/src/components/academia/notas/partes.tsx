// Las otras partes de «Mis notas» (25-dic-2026): la portada con el promedio, lo que conviene reforzar, los niveles con lo
// que se recibió en cada uno y lo último que hizo el alumno.
import { useState } from "react";
import { Link } from "wouter";
import { BookOpen, Check, ChevronDown, ChevronRight, ClipboardCheck, Download, GraduationCap, HeartHandshake, IdCard, Lock, PenLine, ScrollText, Sparkles, UserPlus, type LucideIcon } from "lucide-react";
import type { AcademiaEstado, Medalla } from "@shared/academia-base";
import type { AlumnoDetalle } from "@shared/academia-direccion";
import type { HechoMio, MiAvance, MotivoReforzar } from "@shared/academia-mi-avance";
import { atributosDeDescarga } from "@/components/academia/descargas";
import { fecha, hace } from "@/components/academia/seguimiento";
import { nivelCerrado } from "@/components/academia/salon/mapa-niveles";
import { Aro } from "@/components/academia/salon/piezas";
import { enlaceRepaso } from "@/components/practicas/tutor";

const METALES: [Medalla, string][] = [["oro", "de oro"], ["plata", "de plata"], ["bronce", "de bronce"]];

export function PortadaNotas({ d, nivel, promedio, medallas, minutos }: { d: AlumnoDetalle; nivel: number; promedio: number | null; medallas: Record<Medalla, number>; minutos: number | null }) {
  const a = d.fila;
  const aprobadas = d.materias.filter((m) => m.estado === "aprobada").length;
  const cifras: [string | number, string][] = [
    [aprobadas, aprobadas === 1 ? "aprobada" : "aprobadas"],
    [d.materias.filter((m) => m.estado === "en-curso").length, "en curso"],
    [d.materias.reduce((s, m) => s + m.lecciones, 0), "lecciones"],
    [minutos == null ? "—" : minutos >= 60 ? `${Math.round(minutos / 60)} h` : `${minutos} min`, "de estudio"],
  ];
  const con = METALES.filter(([m]) => medallas[m] > 0);
  return (
    <header className="sa-hero no-portada" data-nivel={nivel} data-testid="notas-portada">
      <div className="no-yo">
        <Aro pct={promedio ?? 0} tam={94} grosor={8} color="#ffc64d">
          <span><b>{promedio ?? "—"}</b><small>promedio</small></span>
        </Aro>
        <div className="min-w-0 flex-1">
          <h1 tabIndex={-1} data-guia-foco>Mis notas</h1>
          <strong data-testid="expediente-nombre">{a.nombre}</strong>
          {con.length > 0 ? (
            <ul className="no-medallero" aria-label="Mis medallas">
              {con.map(([m, texto]) => (
                <li key={m}><span className="sa-medalla" data-medalla={m} aria-hidden><Sparkles /></span> <span><b>{medallas[m]}</b> <span>{texto}</span></span></li>
              ))}
            </ul>
          ) : (
            <p>Cada materia que apruebes sumará aquí su nota y su medalla.</p>
          )}
        </div>
      </div>
      <ul className="no-cifras" data-testid="expediente-resumen">
        {cifras.map(([n, texto]) => <li key={texto}><b>{n}</b><span>{texto}</span></li>)}
      </ul>
      <div className="no-botones">
        <Link href="/academia/carne" data-testid="notas-carne"><IdCard aria-hidden /> <span>Mi carné</span></Link>
        <a href="/api/academia/expediente/pdf" data-tono="oro" download={`expediente-${a.matricula}`.toLowerCase().replace(/[^a-z0-9-]+/g, "-") + ".pdf"} {...atributosDeDescarga()} data-testid="expediente-pdf">
          <Download aria-hidden /> <span>Descargar PDF</span>
        </a>
      </div>
    </header>
  );
}

function Motivo({ m }: { m: MotivoReforzar }) {
  const texto =
    m.tipo === "practica" ? `Tu mejor práctica: ${m.mejor}`
    : m.tipo === "errores" ? (m.n === 1 ? "1 error por repasar" : `${m.n} errores por repasar`)
    : `Repaso: ${m.bien} de ${m.total} bien`;
  return <li className="sa-chip" data-tono="oro">{texto}</li>;
}

/** Las lecciones a las que conviene volver, con su porqué y el botón para hacerlo. */
export function Reforzar({ lista }: { lista: MiAvance["reforzar"] }) {
  if (!lista.length) return <p className="sa-tarjeta px-4 py-4 text-[14px] leading-snug text-ac-texto-2" data-testid="notas-reforzar">Vas bien: ninguna lección te está costando. Si algo se te complica, aparecerá aquí con lo que puedes hacer.</p>;
  return (
    <ul className="sa-tarjeta no-reforzar px-[15px] sm:px-5" data-testid="notas-reforzar">
      {lista.map((x) => {
        const errores = x.motivos.some((m) => m.tipo === "errores");
        return (
          <li key={x.leccionId}>
            <b>{x.titulo}</b>
            <p><span>{`Lección ${x.n}`}</span> · <span>{x.materia}</span></p>
            <ul className="sa-datos">{x.motivos.map((m) => <Motivo key={m.tipo} m={m} />)}</ul>
            <div className="no-hacer">
              {errores && <Link href={enlaceRepaso({ materia: x.materiaId })} className="sa-boton"><HeartHandshake aria-hidden /> <span>Repasar con mi tutor</span></Link>}
              <Link href={`/academia/practica/${x.leccionId}`} className="sa-boton" data-tono={errores ? "suave" : undefined}><PenLine aria-hidden /> <span>Repetir la práctica</span></Link>
              <Link href={`/academia/leccion/${x.leccionId}`} className="sa-boton" data-tono="suave"><BookOpen aria-hidden /> <span>Volver a leerla</span></Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Los cinco niveles: el completado con su promedio y su certificado, el que curso y cuándo se abren los demás. */
export function MisNiveles({ e, d }: { e: AcademiaEstado; d: AlumnoDetalle }) {
  const certificados = d.certificados.filter((c) => !c.revocado);
  return (
    <ul className="sa-tarjeta px-[15px] sm:px-5 divide-y divide-[color:var(--sa-raya)]" data-testid="notas-niveles">
      {e.niveles.map((n) => {
        const mio = d.niveles.find((x) => x.n === n.n);
        const cerrado = nivelCerrado(e.niveles, n.n);
        const aprobadas = n.materias.filter((m) => m.estado === "aprobada").length;
        const certificado = certificados.find((c) => c.tipo === "nivel" && c.ref === String(n.n));
        const hecho = mio?.completado ?? null;
        return (
          <li key={n.n} data-nivel={n.n} className="sa-clara">
            <Link href={certificado ? `/academia/certificado/${certificado.codigo}` : `/academia/nivel/${n.n}`} className="no-nivel" data-cerrado={!!cerrado || undefined} data-testid={`notas-nivel-${n.n}`}>
              <Aro pct={hecho ? 100 : (100 * aprobadas) / Math.max(1, n.materias.length)} tam={46} grosor={5}>
                {hecho ? <Check strokeWidth={3} aria-hidden /> : cerrado ? <Lock aria-hidden /> : <b>{`${aprobadas}/${n.materias.length}`}</b>}
              </Aro>
              <span>
                <strong>{`Nivel ${n.n} · ${n.nombre}`}</strong>
                <small>
                  {hecho ? (
                    <><span>{`Completado el ${fecha(hecho)}`}</span>{mio?.promedio != null && <> · <span>{`Promedio ${mio.promedio}`}</span></>}</>
                  ) : cerrado ? (
                    <span>{`Se abre al completar el Nivel ${n.n - 1}`}</span>
                  ) : aprobadas === n.materias.length ? (
                    <span>Aprobaste sus materias: falta cerrarlo</span>
                  ) : (
                    <span>{`${aprobadas} de ${n.materias.length} materias aprobadas`}</span>
                  )}
                </small>
                {certificado && <small className="!text-ac-casi-t"><span>Ver mi certificado</span></small>}
              </span>
              <ChevronRight aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

const ICONO: Record<HechoMio["tipo"], LucideIcon> = { leccion: BookOpen, practica: PenLine, examen: ClipboardCheck, versiculo: ScrollText, aprobada: GraduationCap, inscripcion: UserPlus };

function textoDe(h: HechoMio): string {
  if (h.tipo === "leccion") return `Terminaste la lección ${h.n}: «${h.titulo}»`;
  if (h.tipo === "practica") return h.titulo ? `Hiciste la práctica de la lección ${h.n}: «${h.titulo}»` : "Hiciste la práctica final";
  if (h.tipo === "versiculo") return "Aprendiste el versículo de memoria";
  if (h.tipo === "aprobada") return `Aprobaste ${h.materia}`;
  if (h.tipo === "inscripcion") return `Te inscribiste en ${h.materia}`;
  if (h.examen === "mini") return `Mini prueba ${h.n}`;
  if (h.examen === "breve") return "Escrito breve";
  if (h.examen === "suficiencia") return "Examen de suficiencia";
  if (h.examen === "integral") return `Examen integral del Nivel ${h.n}`;
  if (h.examen === "trabajo") return `Trabajo final de ${h.titulo}`;
  return "Examen final";
}

/** Lo último que hizo, de lo más nuevo a lo más viejo: cinco a la vista y el resto al pedirlo. */
export function UltimasCosas({ hechos }: { hechos: HechoMio[] }) {
  const [todas, setTodas] = useState(false);
  const lista = todas ? hechos : hechos.slice(0, 5);
  return (
    <div className="sa-tarjeta">
      <ol className="no-hechos" data-testid="notas-ultimas">
        {lista.map((h, i) => {
          const Icono = ICONO[h.tipo];
          const aparte = h.materia && h.tipo !== "aprobada" && h.tipo !== "inscripcion";
          return (
            <li key={`${h.tipo}-${h.fecha}-${i}`} data-tipo={h.tipo}>
              <i aria-hidden><Icono /></i>
              <span>
                {textoDe(h)}
                <small>{aparte && <><span>{h.materia}</span> · </>}<time dateTime={h.fecha}>{hace(h.fecha)}</time></small>
              </span>
              {h.nota != null && <em aria-label={`Nota ${h.nota}`}>{h.nota}</em>}
            </li>
          );
        })}
      </ol>
      {hechos.length > 5 && (
        <button type="button" className="flex min-h-12 w-full items-center justify-center gap-1.5 border-t border-[color:var(--sa-raya)] text-[14px] font-bold text-ac-pri-texto" aria-expanded={todas} onClick={() => setTodas((t) => !t)}>
          <span>{todas ? "Ver menos" : "Ver más"}</span> <ChevronDown className={`h-4 w-4 transition-transform ${todas ? "rotate-180" : ""}`} aria-hidden />
        </button>
      )}
    </div>
  );
}
