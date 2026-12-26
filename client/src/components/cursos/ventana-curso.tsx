// La ventana para crear o cambiar un curso (panel → Cursos): lo que se ve en la página, quién lo da, cuántos caben y cuándo se
// puede pedir entrar. La foto se sube desde el teléfono.
import { useRef, useState } from "react";
import { CalendarClock, DoorClosed, DoorOpen, GraduationCap, ImagePlus, Loader2, Plus, Save, Trash2, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Campo, Elegir, Linea, Parrafo, VentanaLado } from "@/components/admin/campos";
import { useAlcance } from "@/components/admin/comunidad/api-comunidad";
import { TituloCuenta, type CuentaPanel } from "@/components/admin/personas-piezas";
import { uploadFile } from "@/components/media/upload";
import { useToast } from "@/hooks/use-toast";
import { aIso, paraCampo } from "@/lib/fecha-campo";
import { ROLES, type RolId } from "@shared/roles";
import { COURSE_CATEGORIES } from "@shared/schema";
import { useCursos, type CursoPanel } from "./api-cursos";
import "@/components/admin/sitio/sitio.css";
import "./cursos.css";

const PUERTAS = [["open", "Abiertas", DoorOpen], ["scheduled", "Programadas", CalendarClock], ["closed", "Cerradas", DoorClosed]] as const;
/** Quiénes suelen enseñar van primero en la lista de maestros. */
const ENSENAN = ["maestro_ministerio", "obrero", "maestro_iglesia", "admin_iglesia", "director", "admin", "staff_global"];
export function losQueEnsenan(personas: readonly CuentaPanel[]): CuentaPanel[] {
  const peso = (u: CuentaPanel) => (ENSENAN.includes(u.role) ? 0 : 1);
  return personas.filter((u) => u.isActive !== false && !u.pendienteRevision).sort((a, b) => peso(a) - peso(b) || (a.displayName || a.username).localeCompare(b.displayName || b.username, "es"));
}
export const OpcionesDeMaestro = ({ personas }: { personas: readonly CuentaPanel[] }) => <>{personas.map((u) => <option key={u.id} value={u.id}>{`${u.displayName || u.username} · ${ROLES[u.role as RolId] ?? u.role}`}</option>)}</>;

export function VentanaCurso({ curso, personas, mio, alCerrar, alGuardar }: { curso: CursoPanel | null; personas: readonly CuentaPanel[]; /** El maestro que crea o cambia su propio curso: no elige a otro ni avisa a todos los miembros. */ mio?: number; alCerrar: () => void; alGuardar?: (id: number) => void }) {
  const { crear, cambiar } = useCursos();
  const { toast } = useToast();
  const { data: alcance } = useAlcance(!mio);
  const guardando = crear.isPending || cambiar.isPending;
  const [f, setF] = useState(() => ({
    titulo: curso?.title ?? "", descripcion: curso?.description ?? "", categoria: curso?.category ?? "general", foto: curso?.imageUrl ?? "", cupo: curso?.maxStudents ? String(curso.maxStudents) : "",
    maestro: curso?.teacherId ? String(curso.teacherId) : mio ? String(mio) : "", visible: curso?.isActive ?? true, puerta: curso?.enrollmentStatus ?? "open", abre: paraCampo(curso?.enrollmentOpenDate), cierra: paraCampo(curso?.enrollmentCloseDate), avisar: !mio,
  }));
  const [subiendo, setSubiendo] = useState<number | null>(null);
  const [fallo, setFallo] = useState<string | null>(null);
  const elegirFoto = useRef<HTMLInputElement>(null);
  const poner = (c: Partial<typeof f>) => setF((x) => ({ ...x, ...c }));

  const cupo = Number(f.cupo);
  const problema = f.titulo.trim().length < 3 ? "Ponle un nombre." : f.descripcion.trim().length < 10 ? "Cuenta en una o dos líneas qué se aprende." : f.cupo && (!Number.isInteger(cupo) || cupo < 1) ? "Los lugares van en números: 20, por ejemplo."
    : f.puerta === "scheduled" && !f.abre ? "Di cuándo se abren las inscripciones." : f.puerta !== "closed" && f.cierra && f.cierra <= (f.puerta === "scheduled" ? f.abre : paraCampo(new Date())) ? "La fecha de cierre ya pasó o es antes de abrir." : null;

  const subirFoto = async (archivo: File | undefined) => {
    if (!archivo) return;
    setFallo(null);
    setSubiendo(0);
    try {
      poner({ foto: (await uploadFile(archivo, { folder: "cursos", onProgress: setSubiendo })).url });
    } catch (e) {
      setFallo(e instanceof Error ? e.message : "No se pudo subir la foto.");
    } finally {
      setSubiendo(null);
    }
  };
  const guardar = (cerrar: () => void) => {
    setFallo(null);
    const datos = {
      title: f.titulo.trim(), description: f.descripcion.trim(), category: f.categoria, imageUrl: f.foto || null, maxStudents: cupo || null, teacherId: f.maestro ? Number(f.maestro) : null, isActive: f.visible,
      enrollmentStatus: f.puerta, enrollmentOpenDate: f.puerta === "scheduled" ? aIso(f.abre) : null, enrollmentCloseDate: f.puerta === "closed" ? null : aIso(f.cierra),
    };
    const listo = { onSuccess: (c: { id: number }) => { toast({ title: curso ? "Curso guardado" : "Curso creado" }); alGuardar?.(c.id); cerrar(); }, onError: (e: Error) => setFallo(e.message) };
    if (curso) cambiar.mutate({ id: curso.id, datos }, listo);
    else crear.mutate({ ...datos, avisar: f.avisar }, listo);
  };

  return (
    <VentanaLado icono={curso ? GraduationCap : Plus} titulo={curso ? "Cambiar el curso" : "Curso nuevo"} detalle={curso ? curso.title : "Sale en la página de cursos"} alCerrar={alCerrar} testId="ventana-curso">
      {(cerrar) => ({
        cuerpo: (
          <>
            <div className="ps-tarjeta grid gap-3.5">
              <Campo id="curso-titulo" nombre="Nombre del curso" valor={f.titulo} tope={90}><Linea id="curso-titulo" valor={f.titulo} alCambiar={(titulo) => poner({ titulo })} tope={90} pista="Homilética 1" testId="input-course-title" /></Campo>
              <Campo id="curso-descripcion" nombre="Qué se aprende"><Parrafo id="curso-descripcion" valor={f.descripcion} alCambiar={(descripcion) => poner({ descripcion })} lineas={4} pista="Para quién es, qué van a aprender y cuánto dura." testId="input-course-description" /></Campo>
              <div className="ca-dos">
                <Campo id="curso-categoria" nombre="Tema"><Elegir id="curso-categoria" valor={f.categoria} alCambiar={(categoria) => poner({ categoria })} testId="select-course-category">{Object.entries(COURSE_CATEGORIES).map(([id, n]) => <option key={id} value={id}>{n}</option>)}</Elegir></Campo>
                {!mio && <Campo id="curso-maestro" nombre="Maestro"><Elegir id="curso-maestro" valor={f.maestro} alCambiar={(maestro) => poner({ maestro })} testId="select-course-teacher"><option value="">Sin maestro todavía</option><OpcionesDeMaestro personas={losQueEnsenan(personas)} /></Elegir></Campo>}
              </div>
            </div>

            <div className="ps-tarjeta grid gap-3">
              <TituloCuenta icono={ImagePlus}>Foto</TituloCuenta>
              {f.foto && <img src={f.foto} alt="La foto del curso" className="st-foto" data-testid="curso-foto" />}
              <input ref={elegirFoto} type="file" accept="image/*" className="hidden" onChange={(e) => { void subirFoto(e.target.files?.[0]); e.target.value = ""; }} data-testid="curso-archivo" />
              <div className="flex gap-2">
                <button type="button" className="ps-suave flex-1" onClick={() => elegirFoto.current?.click()} disabled={subiendo != null} data-testid="curso-subir">{subiendo != null ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ImagePlus aria-hidden="true" />} {subiendo != null ? `Subiendo ${subiendo} %` : f.foto ? "Cambiar la foto" : "Subir una foto"}</button>
                {f.foto && <button type="button" className="ps-suave" onClick={() => poner({ foto: "" })} aria-label="Quitar la foto"><Trash2 aria-hidden="true" /></button>}
              </div>
            </div>

            <div className="ps-tarjeta grid gap-3.5">
              <TituloCuenta icono={Users}>Inscripciones</TituloCuenta>
              <div className="cr-puertas" role="group" aria-label="Cómo están las inscripciones">
                {PUERTAS.map(([id, n, Icono]) => <button key={id} type="button" aria-pressed={f.puerta === id} onClick={() => poner({ puerta: id })} data-testid={`curso-puerta-${id}`}><Icono aria-hidden="true" />{n}</button>)}
              </div>
              {f.puerta === "closed" ? <p className="cr-nadie">Nadie puede pedir entrar. Los que ya están siguen igual.</p> : (
                <div className="ca-dos">
                  {f.puerta === "scheduled" && <Campo id="curso-abre" nombre="Se abren"><Linea id="curso-abre" tipo="datetime-local" valor={f.abre} alCambiar={(abre) => poner({ abre })} testId="input-course-open" /></Campo>}
                  <Campo id="curso-cierra" nombre="Se cierran solas" opcional><Linea id="curso-cierra" tipo="datetime-local" valor={f.cierra} alCambiar={(cierra) => poner({ cierra })} testId="input-course-close" /></Campo>
                </div>
              )}
              <Campo id="curso-cupo" nombre="Lugares" opcional ayuda="Cuántos pueden estudiar a la vez. Vacío: todos los que quieran.">
                <Input id="curso-cupo" inputMode="numeric" value={f.cupo} maxLength={4} onChange={(e) => poner({ cupo: e.target.value.replace(/\D/g, "") })} placeholder="Sin límite" className="ca-entrada" data-testid="input-course-max" />
              </Campo>
            </div>

            <div className="ps-tarjeta grid gap-2 p-2!">
              <div className="ca-si">
                <label htmlFor="curso-visible"><b>Se ve en la página</b><small>{f.visible ? "Cualquiera lo encuentra en Cursos." : "Está oculto: solo se ve aquí."}</small></label>
                <Switch id="curso-visible" checked={f.visible} onCheckedChange={(visible) => poner({ visible })} data-testid="switch-course-active" />
              </div>
              {!curso && !mio && f.visible && (
                <div className="ca-si">
                  <label htmlFor="curso-avisar"><b>Avisarles a los miembros</b><small>{f.avisar ? `Les llega a la campana, al teléfono y al correo${alcance ? ` (${alcance.todos.personas} personas)` : ""}.` : "Se publica sin avisar."}</small></label>
                  <Switch id="curso-avisar" checked={f.avisar} onCheckedChange={(avisar) => poner({ avisar })} data-testid="switch-course-avisar" />
                </div>
              )}
            </div>
          </>
        ),
        pie: (
          <>
            {(fallo || (problema && f.titulo)) && <p role={fallo ? "alert" : undefined} className={fallo ? undefined : "text-[var(--ac-texto-2)]!"} data-testid="curso-falta">{fallo ?? problema}</p>}
            <div>
              <button type="button" className="ps-boton" disabled={!!problema || guardando || subiendo != null} onClick={() => guardar(cerrar)} data-testid="button-submit-course">
                {guardando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />} {guardando ? "Guardando…" : curso ? "Guardar" : f.visible ? "Publicar" : "Guardar oculto"}
              </button>
            </div>
          </>
        ),
      })}
    </VentanaLado>
  );
}
