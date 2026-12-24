// El vistazo de un alumno (24-dic-2026): la ventana que abre el «ojito» de la tabla (tabla-alumnos.tsx), sin salir de la
// lista. Arriba, quién es y cómo va; después lo más importante en pocas palabras, sus cifras, cuánto estudia, cuánto
// tarda en cada lección, qué le cuesta y lo último que hizo. Las flechas pasan al alumno siguiente de la lista, y abajo
// están siempre las dos cosas que se hacen con él: escribirle y abrir su perfil completo. El botón atrás la cierra.
import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Mail, MessageSquareText, Phone, X } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { irDesdeCapa, useCerrarConAtras } from "@/lib/navegacion";
import { plantillaParaAlertas } from "@shared/academia-mensajes";
import { duracion } from "@shared/academia-perfil";
import { enHoras, type AlumnoTabla } from "@shared/academia-tabla";
import type { VistazoAlumno } from "@shared/academia-vistazo";
import { useVistazo } from "@/components/academia/api-perfil";
import { BarrasSemanas } from "@/components/academia/perfil-graficos";
import { fecha, hace, numero } from "@/components/academia/seguimiento";
import { AvancePorNivel, ChipSituacion, EnPocasPalabras, FotoAlumno, LeccionPorLeccion, LoQueLeCuesta, LoUltimoQueHizo } from "./graficos-alumno";

/** El número para WhatsApp (solo si se sabe su código de país; si no, el enlace abriría el chat de otra persona). */
export function paraWhatsapp(telefono: string | undefined, pais: string): string | null {
  const t = (telefono ?? "").trim();
  const digitos = t.replace(/\D/g, "");
  if (t.startsWith("+") && digitos.length >= 8) return digitos;
  if (digitos.startsWith("00") && digitos.length >= 10) return digitos.slice(2);
  if (/^(estados unidos|canadá|puerto rico)$/i.test(pais.trim())) {
    if (digitos.length === 10) return `1${digitos}`;
    if (digitos.length === 11 && digitos.startsWith("1")) return digitos;
  }
  return null;
}

function Cifra({ etiqueta, valor, nota, testId }: { etiqueta: string; valor: string; nota: string; testId?: string }) {
  return (
    <div className="glass-card p-3.5" data-testid={testId}>
      <dt className="text-xs text-muted-foreground">{etiqueta}</dt>
      <dd>
        <span className="mt-1 block text-xl font-semibold leading-tight tabular-nums sm:text-2xl">{valor}</span>
        <span className="mt-1 block text-xs text-muted-foreground">{nota}</span>
      </dd>
    </div>
  );
}

/** Las seis cifras del seguimiento. */
export function CifrasAlumno({ a, estudio }: { a: AlumnoTabla; estudio: VistazoAlumno["estudio"] }) {
  const t = a.tabla;
  const semana = t.semanas[t.semanas.length - 1] ?? 0;
  const dias = estudio.diasActivos30;
  return (
    <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3" data-testid="vistazo-cifras">
      <Cifra etiqueta="Puntaje" valor={numero(t.puntaje)} nota={t.promedio != null ? `promedio ${t.promedio} en ${a.aprobadas} ${a.aprobadas === 1 ? "materia aprobada" : "materias aprobadas"}` : "todavía sin materias aprobadas"} testId="cifra-puntaje" />
      <Cifra etiqueta="Avance" valor={`${t.nivelPct} %`} nota={`del Nivel ${t.nivel} · ${a.lecciones} ${a.lecciones === 1 ? "lección" : "lecciones"} en total`} testId="cifra-avance" />
      <Cifra etiqueta="Esta semana" valor={enHoras(semana)} nota={`de ${enHoras(t.metaSemanal)} de meta`} testId="cifra-semana" />
      <Cifra etiqueta="Por lección" valor={t.porLeccion ? duracion(t.porLeccion.segundos) : "Sin medir"} nota={t.porLeccion ? `se esperan ${duracion(t.porLeccion.esperado)}` : "todavía sin lecciones medidas"} testId="cifra-leccion" />
      <Cifra etiqueta="Días de estudio" valor={`${dias} de 30`} nota={estudio.racha > 1 ? `lleva ${estudio.racha} días seguidos` : `${enHoras(estudio.minutos30)} en el último mes`} testId="cifra-dias" />
      <Cifra etiqueta="Última actividad" valor={hace(a.ultima)} nota={`se inscribió el ${fecha(a.desde)}`} testId="cifra-ultima" />
    </dl>
  );
}

const BOTON_CONTACTO = "inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-sm font-medium hover:border-ac-pri transition";

function Contacto({ a }: { a: AlumnoTabla }) {
  if (!a.telefono && !a.correo) return null;
  const wa = paraWhatsapp(a.telefono, a.pais);
  return (
    <div className="flex flex-wrap gap-2" data-testid="vistazo-contacto">
      {wa && <a className={BOTON_CONTACTO} href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><SiWhatsapp className="h-4 w-4 text-ac-bien-b" aria-hidden="true" /> WhatsApp</a>}
      {a.telefono && <a className={BOTON_CONTACTO} href={`tel:${a.telefono.replace(/[^\d+]/g, "")}`}><Phone className="h-4 w-4" aria-hidden="true" /> {a.telefono}</a>}
      {a.correo && <a className={`${BOTON_CONTACTO} max-w-full`} href={`mailto:${a.correo}`}><Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> <span className="truncate">{a.correo}</span></a>}
    </div>
  );
}

/** Lo que se ve mientras llegan los datos: los huecos de cada parte, con su misma altura. */
function Huecos() {
  return (
    <div className="space-y-4" role="status" aria-label="Cargando su seguimiento">
      {["h-40", "h-48", "h-56", "h-72"].map((h) => <div key={h} className={`${h} animate-pulse rounded-2xl bg-muted/70 motion-reduce:animate-none`} />)}
    </div>
  );
}

export type VentanaAlumno = {
  alumno: AlumnoTabla;
  /** Su puesto en la tabla y entre cuántos (null: todavía sin puesto). */
  puesto: { n: number; de: number; por: string } | null;
  /** En qué lugar de la lista está, para pasar de uno a otro (null: un filtro ya lo dejó fuera). */
  lugar: { n: number; de: number } | null;
  alAnterior: (() => void) | null;
  alSiguiente: (() => void) | null;
  enlace: string;
  /** Con permiso de escribir: cierra la ventana y abre Mensajes con el alumno y el mensaje que va con su alerta. */
  alEscribir: ((plantilla?: string) => void) | null;
  alCerrar: () => void;
  /** Más acciones para el pie (los correos listos). */
  children?: ReactNode;
};

export function VistazoDeAlumno({ alumno: a, puesto, lugar, alAnterior, alSiguiente, enlace, alEscribir, alCerrar, children }: VentanaAlumno) {
  const cerrarYa = useCerrarConAtras(alCerrar);
  const q = useVistazo(a.userId);
  const v = q.data;
  const cuerpo = useRef<HTMLDivElement>(null);
  // al pasar a otro alumno se empieza otra vez desde arriba
  useEffect(() => {
    cuerpo.current?.scrollTo({ top: 0 });
  }, [a.userId]);
  // la página del perfil toma el lugar de esta ventana en el historial: «Volver» regresa a la tabla
  const alPerfil = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    cerrarYa(() => {
      alCerrar();
      irDesdeCapa(enlace);
    });
  };
  const paso = "inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card hover:border-ac-pri transition disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ac-foco";
  return (
    <Sheet open onOpenChange={(abierta) => { if (!abierta) cerrarYa(); }}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl [&>button.absolute]:hidden" onOpenAutoFocus={(e) => { e.preventDefault(); cuerpo.current?.focus({ preventScroll: true }); }} data-testid="vistazo-alumno">
        <header className="shrink-0 border-b border-border px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] sm:px-5">
          <div className="flex items-center gap-2">
            <button type="button" className={paso} onClick={() => alAnterior?.()} disabled={!alAnterior} aria-label="El alumno anterior de la lista" data-testid="vistazo-anterior"><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
            <button type="button" className={paso} onClick={() => alSiguiente?.()} disabled={!alSiguiente} aria-label="El alumno siguiente de la lista" data-testid="vistazo-siguiente"><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
            {lugar && <span className="text-sm text-muted-foreground tabular-nums">{`${lugar.n} de ${lugar.de}`}</span>}
            <Button variant="outline" className="ml-auto h-11 gap-1.5 rounded-full px-4" onClick={() => cerrarYa()} data-testid="vistazo-cerrar"><X className="h-4 w-4" aria-hidden="true" /> Cerrar</Button>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <FotoAlumno key={a.userId} nombre={a.nombre} foto={a.tabla.foto} className="h-14 w-14 text-lg" />
            <div className="min-w-0 flex-1">
              <SheetTitle className="text-lg leading-tight" data-testid="vistazo-nombre">{a.nombre}</SheetTitle>
              <SheetDescription className="text-xs leading-snug">{[a.matricula, a.pais, a.iglesia].filter(Boolean).join(" · ")}</SheetDescription>
              <span className="mt-1.5 flex flex-wrap items-center gap-2">
                <ChipSituacion a={a} />
                <span className="text-xs font-medium" data-testid="vistazo-puesto">{puesto ? `Puesto ${puesto.n} de ${puesto.de} ${puesto.por}` : "Todavía sin puesto"}</span>
              </span>
            </div>
          </div>
        </header>

        <div ref={cuerpo} tabIndex={-1} className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 focus:outline-hidden sm:px-5">
          {q.error ? (
            <div className="glass-card p-5 text-center">
              <p className="text-sm text-ac-mal-t" role="alert">{q.error.message}</p>
              <Button variant="outline" className="mt-3 h-11" onClick={() => void q.refetch()}>Probar otra vez</Button>
            </div>
          ) : !v ? (
            <Huecos />
          ) : (
            <>
              <EnPocasPalabras frases={v.frases} proximo={v.proximo} />
              <CifrasAlumno a={v.fila} estudio={v.estudio} />
              <Contacto a={v.fila} />
              <LoQueLeCuesta dificultades={v.dificultades} />
              <LeccionPorLeccion key={a.userId} materias={v.materias} />
              {v.estudio.minutosTotal > 0 && <BarrasSemanas titulo="Cuánto estudia cada semana" semanas={v.estudio.semanas} valor={(s) => s.minutos} unidad={enHoras} meta={v.estudio.metaSemanal} testId="vistazo-semanas" compacto />}
              <AvancePorNivel niveles={v.niveles} especialidades={v.especialidades} />
              <LoUltimoQueHizo hechos={v.ultimas} />
            </>
          )}
        </div>

        <footer className="shrink-0 border-t border-border bg-background px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-5">
          {children}
          <div className="flex gap-2">
            {alEscribir && (
              <Button className="fire-btn-primary h-12 flex-1 gap-2" onClick={() => alEscribir(v ? plantillaParaAlertas(v.alertas.map((x) => x.clave)) : undefined)} data-testid="vistazo-escribirle">
                <MessageSquareText className="h-4 w-4" aria-hidden="true" /> Escribirle
              </Button>
            )}
            <Button asChild variant="outline" className="h-12 flex-1 gap-2">
              <a href={enlace} onClick={alPerfil} data-testid="vistazo-perfil">
                <ExternalLink className="h-4 w-4" aria-hidden="true" /> Perfil completo
              </a>
            </Button>
          </div>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
