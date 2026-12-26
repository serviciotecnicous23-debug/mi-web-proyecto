// La gente de un curso, por grupos: quien espera respuesta, quien estudia, quien terminó (con su certificado) y quien no entró o
// lo dejó. Al contestar, a la persona le llega el aviso a su campana y a su teléfono.
import { lazy, Suspense, useState } from "react";
import { Award, Check, CheckCheck, GraduationCap, Loader2, LogOut, RotateCcw, UserX, X } from "lucide-react";
import { Cargando } from "@/components/admin/campos";
import { FotoDeCuenta } from "@/components/admin/personas-piezas";
import type { Confirmacion } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { lugaresLibres, type CuentasCurso } from "@shared/cursos-panel";
import { haceTanto } from "@shared/miembros";
import { useCursos, useInscritos, type CursoPanel, type Inscrito } from "./api-cursos";

const VentanaCertificado = lazy(() => import("./ventana-certificado").then((m) => ({ default: m.VentanaCertificado })));
const GRUPOS: { id: Inscrito["status"]; texto: string; cuenta: keyof CuentasCurso }[] = [
  { id: "solicitado", texto: "Esperan", cuenta: "esperan" }, { id: "aprobado", texto: "Estudian", cuenta: "estudian" }, { id: "completado", texto: "Terminaron", cuenta: "terminaron" }, { id: "rechazado", texto: "Fuera", cuenta: "rechazadas" },
];
const CABEN = 8;

export function Inscritos({ curso, n, alVer, confirmar, asistencia }: { curso: CursoPanel; n: CuentasCurso; alVer: (id: number, inscrito: Inscrito) => void; confirmar: (c: Confirmacion) => void; /** A cuántas clases vino, si se ha pasado lista (panel del maestro). */ asistencia?: (userId: number) => string | null }) {
  const { data, isLoading, error, refetch } = useInscritos(curso.id);
  const { contestar, aprobarTodos } = useCursos();
  const { toast } = useToast();
  const [elegido, setElegido] = useState<Inscrito["status"] | null>(null);
  const [todos, setTodos] = useState(false);
  const [certificado, setCertificado] = useState<Inscrito | null>(null);
  if (isLoading) return <Cargando que="los inscritos" />;
  if (error) return <p className="pa-aviso" role="alert">No se pudo cargar la lista. <button type="button" className="underline" onClick={() => void refetch()}>Probar otra vez</button></p>;
  // Los que esperan, por orden de llegada: es el orden en que se aceptan «a los que caben».
  const gente = [...(data ?? [])].sort((a, b) => (a.status === "solicitado" && b.status === "solicitado" ? (Date.parse(a.enrolledAt ?? "") || 0) - (Date.parse(b.enrolledAt ?? "") || 0) : 0));
  const grupos = GRUPOS.map((g) => ({ ...g, son: gente.filter((e) => e.status === g.id) })).filter((g) => g.son.length > 0);
  if (!grupos.length) return <p className="cr-nadie">Todavía nadie ha pedido entrar. Compártelo para que lo conozcan.</p>;
  const grupo = grupos.find((g) => g.id === elegido) ?? grupos[0];
  const libres = lugaresLibres(curso.maxStudents, n.estudian);
  const nombre = (e: Inscrito) => e.user.displayName || e.user.username;
  const responder = (e: Inscrito, status: Inscrito["status"], listo: string) =>
    contestar.mutate({ id: e.id, status }, { onSuccess: () => toast({ title: listo, description: status === "solicitado" ? undefined : `A ${nombre(e)} le llega el aviso.` }), onError: (x) => toast({ title: "No se pudo", description: x.message, variant: "destructive" }) });
  /** Aceptar a alguien cuando el curso ya está lleno se pregunta. */
  const aceptar = (e: Inscrito) => {
    const hacer = () => responder(e, "aprobado", "Aceptado en el curso");
    if (libres !== 0) return hacer();
    confirmar({ titulo: "El curso está lleno", detalle: `Son ${curso.maxStudents} lugares y todos están ocupados. ¿Aceptas también a ${nombre(e)}?`, boton: "Sí, aceptar", tono: "normal", accion: hacer });
  };
  const ocupado = contestar.isPending || aprobarTodos.isPending;
  const muestra = todos ? grupo.son : grupo.son.slice(0, CABEN);
  return (
    <div className="ps-bloque cr-gente" data-testid={`inscritos-${curso.id}`}>
      <div className="mi-filtros" role="group" aria-label="Qué alumnos ver">
        {grupos.map((g) => <button key={g.id} type="button" className="mi-filtro" data-puesto={g.id === grupo.id ? "" : undefined} aria-pressed={g.id === grupo.id} onClick={() => { setElegido(g.id); setTodos(false); }} data-testid={`inscritos-${g.id}`}><span>{g.texto}</span>{`(${g.son.length})`}</button>)}
      </div>
      {grupo.id === "solicitado" && grupo.son.length > 1 && (
        <button type="button" className="ps-suave w-full" disabled={ocupado || libres === 0} data-testid={`inscritos-aprobar-todos-${curso.id}`}
          onClick={() => aprobarTodos.mutate(curso.id, {
            onSuccess: (r) => toast({ title: r.aprobados === 1 ? "1 persona aceptada" : `${r.aprobados} personas aceptadas`, description: r.sinLugar ? `${r.sinLugar === 1 ? "1 sigue" : `${r.sinLugar} siguen`} esperando: ya no hay lugares.` : "A cada una le llega el aviso." }),
            onError: (x) => toast({ title: "No se pudo", description: x.message, variant: "destructive" }),
          })}>
          {aprobarTodos.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <CheckCheck aria-hidden="true" />}
          {libres === 0 ? "El curso está lleno" : libres === 1 && grupo.son.length > 1 ? "Aceptar al primero: solo cabe uno" : libres != null && libres < grupo.son.length ? `Aceptar a los ${libres} que caben` : `Aceptar a los ${grupo.son.length}`}
        </button>
      )}
      {grupo.id === "aprobado" && (
        <p className="cr-clave min-[481px]:hidden"><span><LogOut aria-hidden="true" /> dejó el curso</span><span><GraduationCap aria-hidden="true" /> ya lo terminó</span></p>
      )}
      <ul className="cr-inscritos">
        {muestra.map((e) => (
          <li key={e.id} data-testid={`enrollment-${e.id}`}>
            <button type="button" className="cr-persona" onClick={() => alVer(e.userId, e)} aria-label={`Ver a ${nombre(e)}`}>
              <FotoDeCuenta u={e.user} tam={38} />
              <span>
                <b translate="no">{nombre(e)}</b>
                <small>{grupo.id === "completado" ? (e.grade ? `Nota: ${e.grade}` : e.completedAt ? `Terminó ${haceTanto(e.completedAt)}` : "Terminó") : grupo.id === "aprobado" && (e.grade || asistencia?.(e.userId)) ? [e.grade && `Nota: ${e.grade}`, asistencia?.(e.userId)].filter(Boolean).join(" · ") : e.enrolledAt ? `Lo pidió ${haceTanto(e.enrolledAt)}` : "Lo pidió"}</small>
              </span>
            </button>
            {grupo.id === "solicitado" ? (
              <>
                <button type="button" className="ps-redondo cr-no" disabled={ocupado} aria-label={`No aceptar a ${nombre(e)}`} data-testid={`button-reject-enrollment-${e.id}`}
                  onClick={() => confirmar({ titulo: `¿No aceptar a ${nombre(e)}?`, detalle: `Le llega un aviso amable de que esta vez no entró en «${curso.title}». Después puedes aceptarlo si cambias de idea.`, boton: "No aceptar", accion: () => responder(e, "rechazado", "No aceptado") })}><X aria-hidden="true" /></button>
                <button type="button" className="ps-redondo cr-si" disabled={ocupado} aria-label={`Aceptar a ${nombre(e)}`} onClick={() => aceptar(e)} data-testid={`button-approve-enrollment-${e.id}`}><Check aria-hidden="true" /></button>
              </>
            ) : grupo.id === "aprobado" ? (
              <>
                <button type="button" className="ps-redondo cr-no" disabled={ocupado} aria-label={`${nombre(e)} dejó el curso`} data-testid={`inscrito-dejo-${e.id}`}
                  onClick={() => confirmar({ titulo: `¿${nombre(e)} dejó el curso?`, detalle: "Su lugar queda libre y le llega un aviso. Si vuelve, lo aceptas otra vez desde «Fuera».", boton: "Sí, lo dejó", accion: () => responder(e, "rechazado", "Ya no está en el curso") })}><LogOut aria-hidden="true" /></button>
                <button type="button" className="ps-suave px-3!" disabled={ocupado} data-testid={`button-complete-enrollment-${e.id}`}
                  onClick={() => confirmar({ titulo: `¿${nombre(e)} terminó «${curso.title}»?`, detalle: "Se crea su certificado y le llega el aviso. Si fue un error, puedes volver a dejarlo como estudiando.", boton: "Sí, terminó", tono: "normal", accion: () => responder(e, "completado", "Curso terminado") })}><GraduationCap aria-hidden="true" /><span className="max-[480px]:sr-only">Terminó</span></button>
              </>
            ) : grupo.id === "completado" ? (
              <>
                <button type="button" className="ps-redondo" disabled={ocupado} aria-label={`Volver a dejar a ${nombre(e)} como estudiando`} data-testid={`inscrito-reabrir-${e.id}`}
                  onClick={() => confirmar({ titulo: `¿${nombre(e)} sigue estudiando?`, detalle: "Vuelve a la lista de los que estudian. Su certificado no se borra.", boton: "Sí, sigue", tono: "normal", accion: () => responder(e, "aprobado", "Sigue estudiando") })}><RotateCcw aria-hidden="true" /></button>
                <button type="button" className="ps-suave px-3!" onClick={() => setCertificado(e)} data-testid={`button-view-cert-${e.id}`}><Award aria-hidden="true" /><span className="max-[400px]:sr-only">Certificado</span></button>
              </>
            ) : (
              <button type="button" className="ps-suave px-3!" disabled={ocupado} onClick={() => aceptar(e)} data-testid={`button-approve-enrollment-${e.id}`}><Check aria-hidden="true" /> Aceptar</button>
            )}
          </li>
        ))}
      </ul>
      {grupo.son.length > muestra.length && <button type="button" className="ps-suave h-12! w-full" onClick={() => setTodos(true)}>{`Ver los ${grupo.son.length}`}</button>}
      {certificado && <Suspense fallback={null}><VentanaCertificado inscrito={certificado} curso={curso} alCerrar={() => setCertificado(null)} /></Suspense>}
    </div>
  );
}
