// El vistazo de un alumno (24-dic-2026): la ventana que abre el «ojito» de la tabla (tabla-alumnos.tsx), sin salir de la
// lista. Arriba, quién es y cómo va; después lo más importante en pocas palabras, sus cifras, los correos que se le han
// enviado (los ve la Administración), cuánto estudia, cuánto tarda en cada lección, qué le cuesta y lo último que hizo. Las flechas pasan al alumno siguiente de la lista, y abajo
// están siempre las dos cosas que se hacen con él: escribirle y abrir su perfil completo. El botón atrás la cierra.
import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import { AtSign, ChevronLeft, ChevronRight, ExternalLink, Mail, MessageSquareText, Phone, Trophy, X } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { irDesdeCapa, useCerrarConAtras } from "@/lib/navegacion";
import { paraWhatsapp } from "@/lib/whatsapp";
import { plantillaParaAlertas } from "@shared/academia-mensajes";
import { NOMBRE_SITUACION, enHoras, situacionDe, type AlumnoTabla } from "@shared/academia-tabla";
import { CorreosDeFicha } from "@/components/admin/correos/correos-de-ficha";
import { useVistazo } from "@/components/academia/api-perfil";
import { BarrasSemanas } from "@/components/academia/perfil-graficos";
import { AvancePorNivel, CifrasAlumno, EnPocasPalabras, FotoConAvance, Huecos, ICONO_SITUACION, LeccionPorLeccion, LoQueLeCuesta, LoUltimoQueHizo } from "./graficos-alumno";

/** Cómo hablarle: WhatsApp, una llamada o su correo, cada uno con un toque (con permiso de ver el contacto). */
function Contacto({ a }: { a: AlumnoTabla }) {
  if (!a.telefono && !a.correo) return null;
  const wa = paraWhatsapp(a.telefono, a.pais);
  return (
    <div className="pa-contactos" data-testid="vistazo-contacto">
      {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><i style={{ "--fondo": "#1f9d57", "--tinta": "#fff" } as CSSProperties} aria-hidden="true"><SiWhatsapp className="h-[18px] w-[18px]" /></i>WhatsApp<small>Escribirle</small></a>}
      {a.telefono && <a href={`tel:${a.telefono.replace(/[^\d+]/g, "")}`} title={a.telefono}><i aria-hidden="true"><Phone className="h-[17px] w-[17px]" /></i>Llamar<small>{a.telefono}</small></a>}
      {a.correo && <a href={`mailto:${a.correo}`} title={a.correo}><i aria-hidden="true"><AtSign className="h-[17px] w-[17px]" /></i>Su correo<small>{a.correo}</small></a>}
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
  /** Con permiso de escribir: la Administración, un mensaje directo; los demás, un aviso de la academia con el mensaje que va con su alerta. */
  alEscribir: ((plantilla?: string) => void) | null;
  /** Con permiso de escribir: abre los correos listos, encima de esta ventana. */
  alCorreo: (() => void) | null;
  alCerrar: () => void;
};

export function VistazoDeAlumno({ alumno: a, puesto, lugar, alAnterior, alSiguiente, enlace, alEscribir, alCorreo, alCerrar }: VentanaAlumno) {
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
  const situacion = situacionDe(a);
  const IconoSituacion = ICONO_SITUACION[situacion];
  return (
    <Sheet open onOpenChange={(abierta) => { if (!abierta) cerrarYa(); }}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl [&>button.absolute]:hidden" onOpenAutoFocus={(e) => { e.preventDefault(); cuerpo.current?.focus({ preventScroll: true }); }} data-testid="vistazo-alumno">
        <header className="pa pa-cabeza shrink-0 px-4 pb-3.5 pt-[calc(0.625rem+env(safe-area-inset-top))] sm:px-5" data-nivel={a.tabla.nivel}>
          <div className="flex items-center gap-1.5">
            <button type="button" className="pa-mando" onClick={() => alAnterior?.()} disabled={!alAnterior} aria-label="El alumno anterior de la lista" data-testid="vistazo-anterior"><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
            <button type="button" className="pa-mando" onClick={() => alSiguiente?.()} disabled={!alSiguiente} aria-label="El alumno siguiente de la lista" data-testid="vistazo-siguiente"><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
            {lugar && <span className="ml-1 text-[13px] font-semibold tabular-nums text-white/85">{`${lugar.n} de ${lugar.de}`}</span>}
            <button type="button" className="pa-mando ml-auto" style={{ padding: "0 14px" }} onClick={() => cerrarYa()} data-testid="vistazo-cerrar"><X className="h-4 w-4" aria-hidden="true" /> Cerrar</button>
          </div>
          <div className="mt-2.5 flex items-center gap-3">
            <FotoConAvance key={a.userId} nombre={a.nombre} foto={a.tabla.foto} pct={a.tabla.nivelPct} tam={68} claro />
            <div className="min-w-0 flex-1">
              <SheetTitle className="pa-cabeza-nombre" data-testid="vistazo-nombre">{a.nombre}</SheetTitle>
              <SheetDescription className="pa-cabeza-dato">{[`Nivel ${a.tabla.nivel}`, a.matricula, a.pais, a.iglesia].filter(Boolean).join(" · ")}</SheetDescription>
              <span className="pa-cabeza-chips">
                <span data-s={situacion}><IconoSituacion aria-hidden="true" />{NOMBRE_SITUACION[situacion]}</span>
                <span title={puesto ? `Puesto ${puesto.n} de ${puesto.de} ${puesto.por}` : undefined} data-testid="vistazo-puesto"><Trophy aria-hidden="true" />{puesto ? `Puesto ${puesto.n} de ${puesto.de}` : "Sin puesto aún"}</span>
              </span>
            </div>
          </div>
        </header>

        <div ref={cuerpo} tabIndex={-1} className="pa pa-zona flex-1 space-y-3 overflow-y-auto overscroll-contain bg-ac-fondo px-4 py-3.5 focus:outline-hidden sm:px-5" data-nivel={a.tabla.nivel}>
          {!v && !q.isLoading ? (
            <div className="glass-card p-5 text-center">
              <p className="text-sm text-ac-mal-t" role="alert">{q.error?.message ?? "No se pudo cargar."}</p>
              <Button variant="outline" className="mt-3 h-11" onClick={() => void q.refetch()}>Probar otra vez</Button>
            </div>
          ) : !v ? (
            <Huecos />
          ) : (
            <>
              <EnPocasPalabras frases={v.frases} proximo={v.proximo} />
              <CifrasAlumno a={v.fila} estudio={v.estudio} />
              <Contacto a={v.fila} />
              {alCorreo && <CorreosDeFicha key={`correos-${a.userId}`} id={a.userId} />}
              <LoQueLeCuesta dificultades={v.dificultades} />
              <LeccionPorLeccion key={a.userId} materias={v.materias} />
              {v.estudio.minutosTotal > 0 && <BarrasSemanas titulo="Cuánto estudia cada semana" semanas={v.estudio.semanas} valor={(s) => s.minutos} unidad={enHoras} meta={v.estudio.metaSemanal} testId="vistazo-semanas" compacto />}
              <AvancePorNivel niveles={v.niveles} especialidades={v.especialidades} />
              <LoUltimoQueHizo hechos={v.ultimas} />
            </>
          )}
        </div>

        <footer className="shrink-0 border-t border-border bg-background px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-5">
          <div className="flex gap-2">
            {alCorreo && (
              <Button className="fire-btn-primary h-12 min-w-0 flex-1 gap-2 px-3" onClick={alCorreo} data-testid="vistazo-correo">
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> Correo
              </Button>
            )}
            {alEscribir && (
              <Button variant={alCorreo ? "outline" : "default"} className={`h-12 min-w-0 flex-1 gap-2 px-3 ${alCorreo ? "" : "fire-btn-primary"}`} onClick={() => alEscribir(v ? plantillaParaAlertas(v.alertas.map((x) => x.clave)) : undefined)} title="Un mensaje dentro de la web" data-testid="vistazo-escribirle">
                <MessageSquareText className="h-4 w-4 shrink-0" aria-hidden="true" /> Mensaje
              </Button>
            )}
            <Button asChild variant="outline" className="h-12 min-w-0 flex-1 gap-2 px-3">
              <a href={enlace} onClick={alPerfil} data-testid="vistazo-perfil">
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" /> <span>Perfil<span className={alCorreo ? "hidden sm:inline" : ""}> completo</span></span>
              </a>
            </Button>
          </div>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
