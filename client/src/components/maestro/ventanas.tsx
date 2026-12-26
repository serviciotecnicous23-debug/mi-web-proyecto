// Las ventanas del maestro: programar o cambiar una clase, un anuncio, un material, el horario y la nota de un alumno.
import { useState, type ReactNode } from "react";
import { CalendarPlus, Clock3, FolderPlus, Loader2, Megaphone, MessageCircle, UserRound } from "lucide-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Campo, Elegir, Linea, Parrafo, VentanaLado } from "@/components/admin/campos";
import { FotoDeCuenta } from "@/components/admin/personas-piezas";
import { useCursos, type Inscrito } from "@/components/cursos/api-cursos";
import { useToast } from "@/hooks/use-toast";
import { aIso, paraCampo } from "@/lib/fecha-campo";
import { withAccents } from "@shared/labels";
import { VECES_MAX, cadaSemana } from "@shared/maestro-panel";
import { DAYS_OF_WEEK, MATERIAL_TYPES, MEETING_PLATFORMS, type CourseSession } from "@shared/schema";
import { useDelCurso } from "./api-maestro";

const esEnlace = (x: string) => x.trim() === "" || /^https?:\/\//i.test(x.trim());
const Plataformas = () => <>{Object.entries(MEETING_PLATFORMS).filter(([id]) => id !== "jitsi").map(([id, n]) => <option key={id} value={id}>{n}</option>)}</>;
const Guardar = ({ forma, apagado, haciendo, children, testId }: { forma: string; apagado: boolean; haciendo: boolean; children: ReactNode; testId: string }) => (
  <button type="submit" form={forma} className="ps-boton h-12! w-full" disabled={apagado || haciendo} data-testid={testId}>{haciendo && <Loader2 className="animate-spin" aria-hidden="true" />}{children}</button>
);
const Avisar = ({ si, alCambiar }: { si: boolean; alCambiar: (v: boolean) => void }) => (
  <div className="ps-tarjeta p-2!"><div className="ca-si">
    <label htmlFor="maestro-avisar"><b>Avisarles a los alumnos</b><small>{si ? "Les llega a la campana y al teléfono." : "Se publica sin avisar."}</small></label>
    <Switch id="maestro-avisar" checked={si} onCheckedChange={alCambiar} data-testid="maestro-avisar" />
  </div></div>
);
/** Lo que se dice al guardar, o por qué no se pudo. */
function useAviso() {
  const { toast } = useToast();
  return (titulo: string, cerrar: () => void) => ({ onSuccess: () => { toast({ title: titulo }); cerrar(); }, onError: (e: Error) => { toast({ title: "No se guardó", description: e.message, variant: "destructive" }); } });
}

export function VentanaClase({ curso, clase, sugerido, alCerrar }: { curso: number; clase?: CourseSession; /** El título de la que sigue: «Clase 5». */ sugerido: string; alCerrar: () => void }) {
  const { programar, cambiarClase } = useDelCurso(curso);
  const aviso = useAviso();
  const [x, setX] = useState({ titulo: clase?.title ?? sugerido, detalle: clase?.description ?? "", fecha: paraCampo(clase?.sessionDate), minutos: clase ? String(clase.duration ?? "") : "60", plataforma: clase?.meetingPlatform ?? "zoom", enlace: clase?.meetingUrl ?? "", veces: "1", avisar: true });
  const pon = (c: Partial<typeof x>) => setX((y) => ({ ...y, ...c }));
  const minutos = x.minutos ? Number(x.minutos) : null;
  const listo = x.titulo.trim() !== "" && x.fecha !== "" && esEnlace(x.enlace) && (minutos == null || (minutos >= 5 && minutos <= 600));
  const haciendo = programar.isPending || cambiarClase.isPending;
  const veces = Number(x.veces);
  return (
    <VentanaLado titulo={clase ? "Cambiar la clase" : "Programar clases"} detalle={clase ? clase.title : "Una sola o varias semanas seguidas"} icono={CalendarPlus} alCerrar={alCerrar} testId="ventana-clase">
      {(cerrar) => ({
        cuerpo: (
          <form id="forma-clase" className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            if (!listo || haciendo) return;
            if (clase) cambiarClase.mutate({ id: clase.id, datos: { title: x.titulo.trim(), description: x.detalle.trim() || null, sessionDate: aIso(x.fecha), duration: minutos, meetingUrl: x.enlace.trim() || null, meetingPlatform: x.plataforma } }, aviso("Clase guardada", cerrar));
            else programar.mutate({ titulo: x.titulo, detalle: x.detalle, fechas: cadaSemana(x.fecha, veces), minutos, enlace: x.enlace, plataforma: x.plataforma === "jitsi" ? "otro" : x.plataforma, avisar: x.avisar }, aviso(veces > 1 ? `${veces} clases programadas` : "Clase programada", cerrar));
          }}>
            <Campo id="clase-titulo" nombre="Título"><Linea id="clase-titulo" valor={x.titulo} alCambiar={(titulo) => pon({ titulo })} tope={120} testId="clase-titulo" /></Campo>
            <Campo id="clase-fecha" nombre="Día y hora" ayuda="En la hora de tu teléfono. Cada alumno la ve en la suya."><Linea id="clase-fecha" tipo="datetime-local" valor={x.fecha} alCambiar={(fecha) => pon({ fecha })} testId="clase-fecha" /></Campo>
            <div className="ca-dos">
              <Campo id="clase-minutos" nombre="Cuántos minutos dura"><Input id="clase-minutos" inputMode="numeric" value={x.minutos} maxLength={3} onChange={(e) => pon({ minutos: e.target.value.replace(/\D/g, "") })} className="ca-entrada" data-testid="clase-minutos" /></Campo>
              {!clase && <Campo id="clase-veces" nombre="Cuántas semanas"><Elegir id="clase-veces" valor={x.veces} alCambiar={(v) => pon({ veces: v })} testId="clase-veces">{Array.from({ length: VECES_MAX }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n === 1 ? "Solo esa vez" : `${n} semanas seguidas`}</option>)}</Elegir></Campo>}
            </div>
            <div className="ca-dos">
              <Campo id="clase-plataforma" nombre="Por dónde"><Elegir id="clase-plataforma" valor={x.plataforma} alCambiar={(plataforma) => pon({ plataforma })} testId="clase-plataforma"><Plataformas />{x.plataforma === "jitsi" && <option value="jitsi">{MEETING_PLATFORMS.jitsi}</option>}</Elegir></Campo>
              <Campo id="clase-enlace" nombre="Enlace para entrar" opcional ayuda={esEnlace(x.enlace) ? undefined : "Pégalo completo: empieza por https://"}><Linea id="clase-enlace" tipo="url" valor={x.enlace} alCambiar={(enlace) => pon({ enlace })} pista="https://" testId="clase-enlace" /></Campo>
            </div>
            <Campo id="clase-detalle" nombre="De qué trata" opcional><Parrafo id="clase-detalle" valor={x.detalle} alCambiar={(detalle) => pon({ detalle })} tope={1000} lineas={3} testId="clase-detalle" /></Campo>
            {!clase && <Avisar si={x.avisar} alCambiar={(avisar) => pon({ avisar })} />}
          </form>
        ),
        pie: <Guardar forma="forma-clase" apagado={!listo} haciendo={haciendo} testId="clase-guardar">{clase ? "Guardar los cambios" : veces > 1 ? `Programar las ${veces} clases` : "Programar la clase"}</Guardar>,
      })}
    </VentanaLado>
  );
}

export function VentanaAnuncio({ curso, alCerrar }: { curso: number; alCerrar: () => void }) {
  const { anunciar } = useDelCurso(curso);
  const aviso = useAviso();
  const [x, setX] = useState({ titulo: "", texto: "", fijo: false, avisar: true });
  const pon = (c: Partial<typeof x>) => setX((y) => ({ ...y, ...c }));
  const listo = x.titulo.trim() !== "" && x.texto.trim() !== "";
  return (
    <VentanaLado titulo="Anuncio nuevo" detalle="Lo ven los alumnos en el aula" icono={Megaphone} alCerrar={alCerrar} testId="ventana-anuncio">
      {(cerrar) => ({
        cuerpo: (
          <form id="forma-anuncio" className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (listo && !anunciar.isPending) anunciar.mutate(x, aviso("Anuncio publicado", cerrar)); }}>
            <Campo id="anuncio-titulo" nombre="Título"><Linea id="anuncio-titulo" valor={x.titulo} alCambiar={(titulo) => pon({ titulo })} tope={120} testId="anuncio-titulo" /></Campo>
            <Campo id="anuncio-texto" nombre="Qué les dices" valor={x.texto} tope={3000}><Parrafo id="anuncio-texto" valor={x.texto} alCambiar={(texto) => pon({ texto })} tope={3000} lineas={6} testId="anuncio-texto" /></Campo>
            <div className="ps-tarjeta p-2!"><div className="ca-si">
              <label htmlFor="anuncio-fijo"><b>Dejarlo arriba</b><small>Sale antes que los demás anuncios.</small></label>
              <Switch id="anuncio-fijo" checked={x.fijo} onCheckedChange={(fijo) => pon({ fijo })} data-testid="anuncio-fijo" />
            </div></div>
            <Avisar si={x.avisar} alCambiar={(avisar) => pon({ avisar })} />
          </form>
        ),
        pie: <Guardar forma="forma-anuncio" apagado={!listo} haciendo={anunciar.isPending} testId="anuncio-guardar">Publicar el anuncio</Guardar>,
      })}
    </VentanaLado>
  );
}

export function VentanaMaterial({ curso, orden, alCerrar }: { curso: number; orden: number; alCerrar: () => void }) {
  const { agregarMaterial } = useDelCurso(curso);
  const aviso = useAviso();
  const [x, setX] = useState({ titulo: "", detalle: "", tipo: "documento", enlace: "" });
  const pon = (c: Partial<typeof x>) => setX((y) => ({ ...y, ...c }));
  const listo = x.titulo.trim() !== "" && x.enlace.trim() !== "" && esEnlace(x.enlace);
  return (
    <VentanaLado titulo="Material nuevo" detalle="Un documento, un video o una página" icono={FolderPlus} alCerrar={alCerrar} testId="ventana-material">
      {(cerrar) => ({
        cuerpo: (
          <form id="forma-material" className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (listo && !agregarMaterial.isPending) agregarMaterial.mutate({ title: x.titulo.trim(), description: x.detalle.trim() || undefined, fileUrl: x.enlace.trim(), materialType: x.tipo, sortOrder: orden }, aviso("Material agregado", cerrar)); }}>
            <Campo id="material-titulo" nombre="Nombre"><Linea id="material-titulo" valor={x.titulo} alCambiar={(titulo) => pon({ titulo })} tope={120} testId="material-titulo" /></Campo>
            <Campo id="material-tipo" nombre="Qué es"><Elegir id="material-tipo" valor={x.tipo} alCambiar={(tipo) => pon({ tipo })} testId="material-tipo">{Object.entries(MATERIAL_TYPES).map(([id, n]) => <option key={id} value={id}>{withAccents(n)}</option>)}</Elegir></Campo>
            <Campo id="material-enlace" nombre="Enlace" ayuda={esEnlace(x.enlace) ? "De Google Drive, YouTube o donde lo tengas. Revisa que cualquiera con el enlace pueda abrirlo." : "Pégalo completo: empieza por https://"}><Linea id="material-enlace" tipo="url" valor={x.enlace} alCambiar={(enlace) => pon({ enlace })} pista="https://" testId="material-enlace" /></Campo>
            <Campo id="material-detalle" nombre="Para qué sirve" opcional><Parrafo id="material-detalle" valor={x.detalle} alCambiar={(detalle) => pon({ detalle })} tope={600} lineas={3} testId="material-detalle" /></Campo>
          </form>
        ),
        pie: <Guardar forma="forma-material" apagado={!listo} haciendo={agregarMaterial.isPending} testId="material-guardar">Agregar el material</Guardar>,
      })}
    </VentanaLado>
  );
}

export function VentanaHorario({ curso, alCerrar }: { curso: number; alCerrar: () => void }) {
  const { agregarHorario } = useDelCurso(curso);
  const aviso = useAviso();
  const [x, setX] = useState({ dia: "4", empieza: "19:00", termina: "20:00", plataforma: "zoom", enlace: "", detalle: "" });
  const pon = (c: Partial<typeof x>) => setX((y) => ({ ...y, ...c }));
  const listo = x.empieza !== "" && x.termina > x.empieza && esEnlace(x.enlace);
  return (
    <VentanaLado titulo="Horario de cada semana" detalle="Para que los alumnos sepan cuándo es la clase" icono={Clock3} alCerrar={alCerrar} testId="ventana-horario">
      {(cerrar) => ({
        cuerpo: (
          <form id="forma-horario" className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (listo && !agregarHorario.isPending) agregarHorario.mutate({ dayOfWeek: Number(x.dia), startTime: x.empieza, endTime: x.termina, meetingUrl: x.enlace.trim() || undefined, meetingPlatform: x.plataforma, description: x.detalle.trim() || undefined }, aviso("Horario guardado", cerrar)); }}>
            <Campo id="horario-dia" nombre="Qué día"><Elegir id="horario-dia" valor={x.dia} alCambiar={(dia) => pon({ dia })} testId="horario-dia">{Object.entries(DAYS_OF_WEEK).map(([id, n]) => <option key={id} value={id}>{withAccents(n)}</option>)}</Elegir></Campo>
            <div className="ca-dos">
              <Campo id="horario-empieza" nombre="Empieza"><Linea id="horario-empieza" tipo="time" valor={x.empieza} alCambiar={(empieza) => pon({ empieza })} testId="horario-empieza" /></Campo>
              <Campo id="horario-termina" nombre="Termina" ayuda={x.termina > x.empieza ? undefined : "Tiene que ser después de empezar."}><Linea id="horario-termina" tipo="time" valor={x.termina} alCambiar={(termina) => pon({ termina })} testId="horario-termina" /></Campo>
            </div>
            <Campo id="horario-plataforma" nombre="Por dónde"><Elegir id="horario-plataforma" valor={x.plataforma} alCambiar={(plataforma) => pon({ plataforma })} testId="horario-plataforma"><Plataformas /></Elegir></Campo>
            <Campo id="horario-enlace" nombre="Enlace para entrar" opcional ayuda={esEnlace(x.enlace) ? undefined : "Pégalo completo: empieza por https://"}><Linea id="horario-enlace" tipo="url" valor={x.enlace} alCambiar={(enlace) => pon({ enlace })} pista="https://" testId="horario-enlace" /></Campo>
            <Campo id="horario-detalle" nombre="Nota" opcional><Linea id="horario-detalle" valor={x.detalle} alCambiar={(detalle) => pon({ detalle })} tope={200} testId="horario-detalle" /></Campo>
          </form>
        ),
        pie: <Guardar forma="forma-horario" apagado={!listo} haciendo={agregarHorario.isPending} testId="horario-guardar">Guardar el horario</Guardar>,
      })}
    </VentanaLado>
  );
}

/** Un alumno: cuánto ha venido, su nota y lo que el maestro quiere recordar. Para hablarle, los mensajes de la web. */
export function VentanaAlumno({ inscrito: e, asistencia, alCerrar }: { inscrito: Inscrito; asistencia: { texto: string; ojo: boolean } | null; alCerrar: () => void }) {
  const { calificar } = useCursos();
  const aviso = useAviso();
  const [nota, setNota] = useState(e.grade ?? "");
  const [apunte, setApunte] = useState(e.observations ?? "");
  const nombre = e.user.displayName || e.user.username;
  const puede = e.status === "aprobado" || e.status === "completado";
  return (
    <VentanaLado titulo={nombre} detalle="Su nota y su asistencia" icono={UserRound} alCerrar={alCerrar} testId="ventana-alumno">
      {(cerrar) => ({
        cuerpo: (
          <form id="forma-alumno" className="space-y-4" onSubmit={(ev) => { ev.preventDefault(); if (puede && !calificar.isPending) calificar.mutate({ id: e.id, grade: nota.trim() || null, observations: apunte.trim() || null }, aviso("Guardado", cerrar)); }}>
            <div className="ps-tarjeta flex items-center gap-3">
              <FotoDeCuenta u={e.user} tam={52} />
              <div className="min-w-0 flex-1">
                <b className="block text-[16px] leading-5" translate="no">{nombre}</b>
                {e.user.country && <span className="block text-sm text-muted-foreground">{withAccents(e.user.country)}</span>}
                {asistencia && <span className="pa-chip mt-1.5" data-s={asistencia.ojo ? "mirar" : "al-dia"}>{asistencia.texto}</span>}
              </div>
              <Link href={`/mensajes?to=${e.userId}`} className="ps-suave px-3!" data-testid="alumno-escribir"><MessageCircle aria-hidden="true" />Escribirle</Link>
            </div>
            {asistencia?.ojo && <p className="text-sm">Ha faltado seguido. Una llamada o un mensaje a tiempo suele traerlo de vuelta.</p>}
            {puede ? (
              <>
                <Campo id="alumno-nota" nombre="Nota" opcional ayuda="Como la usas tú: 95, 9/10 o Excelente. Sale en su certificado."><Linea id="alumno-nota" valor={nota} alCambiar={setNota} tope={20} testId="input-grade" /></Campo>
                <Campo id="alumno-apunte" nombre="Observaciones" opcional ayuda="También salen en las planillas del curso."><Parrafo id="alumno-apunte" valor={apunte} alCambiar={setApunte} tope={600} lineas={4} testId="input-observations" /></Campo>
              </>
            ) : <p className="text-sm text-muted-foreground">Cuando lo aceptes en el curso podrás ponerle nota.</p>}
          </form>
        ),
        pie: puede ? <Guardar forma="forma-alumno" apagado={false} haciendo={calificar.isPending} testId="button-submit-grade">Guardar</Guardar> : <button type="button" className="ps-suave h-12! w-full" onClick={cerrar}>Cerrar</button>,
      })}
    </VentanaLado>
  );
}
