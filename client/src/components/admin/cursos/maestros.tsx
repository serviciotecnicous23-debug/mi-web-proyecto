// Cursos → Maestros (25-dic-2026): quién pide enseñar un curso (con aviso si ya tiene maestro), los cursos que no tienen, para
// ponerles uno, y quién enseña qué.
import { useMemo, useState } from "react";
import { BookOpen, Check, ChevronDown, GraduationCap, Info, Trash2, UserRound, X } from "lucide-react";
import { Link } from "wouter";
import { Elegir, Vacio } from "@/components/admin/campos";
import { FotoDeCuenta, RolDe, TituloCuenta, type CuentaPanel } from "@/components/admin/personas-piezas";
import type { Confirmacion } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { haceTanto } from "@shared/miembros";
import { useCursos, usePanoramaCursos, type CursoPanel, type PideEnsenar } from "@/components/cursos/api-cursos";
import { OpcionesDeMaestro, losQueEnsenan } from "@/components/cursos/ventana-curso";
import "@/components/cursos/cursos.css";

export function PanelMaestros({ pedidos, cursos, personas, alVer, alAbrirCurso, confirmar }: {
  pedidos: readonly PideEnsenar[]; cursos: readonly CursoPanel[]; personas: readonly CuentaPanel[]; alVer: (id: number) => void; alAbrirCurso: (id: number) => void; confirmar: (c: Confirmacion) => void;
}) {
  const { maestro, quitarPedido, cambiar } = useCursos();
  const { data: panorama } = usePanoramaCursos();
  const { toast } = useToast();
  const [viejos, setViejos] = useState(false);
  const esperan = pedidos.filter((p) => p.status === "solicitado");
  const contestados = pedidos.filter((p) => p.status !== "solicitado");
  const activos = cursos.filter((c) => c.isActive);
  const sinMaestro = activos.filter((c) => !c.teacherId);
  const cuentaDe = (id: number) => personas.find((u) => u.id === id);
  const ensenan = useMemo(() => {
    const por = new Map<number, CursoPanel[]>();
    for (const c of activos) if (c.teacherId) por.set(c.teacherId, [...(por.get(c.teacherId) ?? []), c]);
    return [...por.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [activos]);
  const posibles = losQueEnsenan(personas);
  const fallo = (e: Error) => toast({ title: "No se pudo", description: e.message, variant: "destructive" });
  const nombre = (p: PideEnsenar) => p.user.displayName || p.user.username;
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Maestros de los cursos" data-testid="panel-maestros">
      <header className="ps-parte">
        <i aria-hidden="true"><BookOpen /></i>
        <div>
          <h2>Maestros</h2>
          <p>{esperan.length ? (esperan.length === 1 ? "1 persona pide enseñar" : `${esperan.length} personas piden enseñar`) : "Nadie espera respuesta"}</p>
        </div>
      </header>

      {!esperan.length ? (
        <Vacio icono={GraduationCap} testId="maestros-vacio"><b>No hay pedidos</b>Cuando un maestro pida enseñar un curso desde su página, sale aquí para que le contestes.</Vacio>
      ) : (
        <ul className="cr-lista cr-pedidos">
          {esperan.map((p) => {
            const curso = cursos.find((c) => c.id === p.courseId);
            const actual = curso?.teacherId && curso.teacherId !== p.userId ? curso.teacher?.displayName || curso.teacher?.username : null;
            const cuenta = cuentaDe(p.userId);
            return (
              <li key={p.id} className="ps-tarjeta cr-pide" data-testid={`teacher-request-${p.id}`}>
                <button type="button" className="cr-persona" onClick={() => alVer(p.userId)} aria-label={`Ver a ${nombre(p)}`}>
                  <FotoDeCuenta u={cuenta ?? { ...p.user, avatarUrl: null }} />
                  <span><b translate="no">{nombre(p)}</b><small>{`Quiere enseñar «${p.course.title}»`}</small></span>
                </button>
                <div className="flex flex-wrap items-center gap-2"><RolDe rol={p.user.role} />{p.createdAt && <span className="text-xs text-muted-foreground">{`Lo pidió ${haceTanto(p.createdAt)}`}</span>}</div>
                {p.message && <p>{p.message}</p>}
                {actual && <p className="cr-ojo"><Info aria-hidden="true" /><span>{`Hoy lo da ${actual}. Si apruebas, el curso pasa a ${nombre(p)}.`}</span></p>}
                <div>
                  <button type="button" className="ps-suave" disabled={maestro.isPending} data-testid={`button-reject-request-${p.id}`}
                    onClick={() => confirmar({ titulo: `¿Decirle que no a ${nombre(p)}?`, detalle: "El curso sigue como está.", boton: "Decirle que no", accion: () => maestro.mutate({ id: p.id, status: "rechazado" }, { onSuccess: () => toast({ title: "Pedido cerrado" }), onError: fallo }) })}><X aria-hidden="true" /> No</button>
                  <button type="button" className="ps-boton" disabled={maestro.isPending} data-testid={`button-approve-request-${p.id}`}
                    onClick={() => confirmar({ titulo: `¿${nombre(p)} enseña «${p.course.title}»?`, detalle: actual ? `Deja de darlo ${actual}. A ${nombre(p)} le llega el aviso.` : "Le llega el aviso y lo encuentra en su panel de maestro.", boton: "Sí, aprobar", tono: "normal", accion: () => maestro.mutate({ id: p.id, status: "aprobado" }, { onSuccess: () => toast({ title: "Aprobado", description: `${nombre(p)} ya es el maestro del curso.` }), onError: fallo }) })}><Check aria-hidden="true" /> Aprobar</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="cr-dos space-y-3">
        {sinMaestro.length > 0 && (
          <div className="ps-tarjeta" data-testid="cursos-sin-maestro">
            <TituloCuenta icono={UserRound} nota={String(sinMaestro.length)}>Cursos sin maestro</TituloCuenta>
            <ul className="cr-lista cr-sin">
              {sinMaestro.map((c) => (
                <li key={c.id}>
                  <b>{c.title}</b>
                  <Elegir valor="" etiqueta={`Maestro de ${c.title}`} testId={`poner-maestro-${c.id}`} alCambiar={(id) => {
                    const quien = cuentaDe(Number(id));
                    if (quien) confirmar({ titulo: `¿${quien.displayName || quien.username} enseña «${c.title}»?`, detalle: "Lo encuentra en su panel de maestro.", boton: "Sí, ponerle", tono: "normal", accion: () => cambiar.mutate({ id: c.id, datos: { teacherId: quien.id } }, { onSuccess: () => toast({ title: "Ya tiene maestro" }), onError: fallo }) });
                  }}>
                    <option value="">Ponerle un maestro…</option><OpcionesDeMaestro personas={posibles} />
                  </Elegir>
                </li>
              ))}
            </ul>
          </div>
        )}
        {ensenan.length > 0 && (
          <div className="ps-tarjeta" data-testid="quien-ensena">
            <TituloCuenta icono={GraduationCap} nota={ensenan.length === 1 ? "1 persona" : `${ensenan.length} personas`}>Quién enseña qué</TituloCuenta>
            <ul className="cr-lista cr-ensena">
              {ensenan.map(([id, suyos]) => {
                const u = cuentaDe(id);
                const alumnos = suyos.reduce((n, c) => n + (panorama?.[c.id]?.estudian ?? 0), 0);
                return (
                  <li key={id}>
                    <button type="button" onClick={() => alVer(id)} aria-label={`Ver a ${u?.displayName || u?.username || "su cuenta"}`}><FotoDeCuenta u={u ?? { username: "?", displayName: null, avatarUrl: null, role: "obrero" }} tam={40} /></button>
                    <div>
                      <b translate="no">{u?.displayName || u?.username || suyos[0].teacher?.displayName || "Una cuenta"}</b>
                      <p>{suyos.map((c, i) => <span key={c.id}>{i > 0 && ", "}<button type="button" className="underline-offset-2 hover:underline" onClick={() => alAbrirCurso(c.id)}>{c.title}</button></span>)}</p>
                      <p>{alumnos === 1 ? "1 alumno estudiando" : `${alumnos} alumnos estudiando`}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {contestados.length > 0 && (
        <div className="space-y-2">
          <button type="button" className="ps-suave h-12! w-full" aria-expanded={viejos} onClick={() => setViejos((v) => !v)}>{viejos ? "Ocultar los contestados" : `Ver los contestados (${contestados.length})`} <ChevronDown className={viejos ? "rotate-180" : ""} aria-hidden="true" /></button>
          {viejos && (
            <ul className="cr-lista cr-pedidos">
              {contestados.map((p) => (
                <li key={p.id} className="ps-tarjeta flex items-center gap-2 py-2!" data-testid={`teacher-request-${p.id}`}>
                  <button type="button" className="cr-persona" onClick={() => alVer(p.userId)}><span><b translate="no">{nombre(p)}</b><small>{`${p.status === "aprobado" ? "Aprobado" : "No aceptado"} · ${p.course.title}`}</small></span></button>
                  <button type="button" className="ps-redondo cr-no" disabled={quitarPedido.isPending} aria-label={`Quitar de la lista el pedido de ${nombre(p)}`} data-testid={`button-delete-request-${p.id}`}
                    onClick={() => confirmar({ titulo: "¿Quitarlo de la lista?", detalle: "No cambia quién enseña el curso. Si quiere, puede volver a pedirlo.", boton: "Quitarlo", accion: () => quitarPedido.mutate(p.id, { onError: fallo }) })}><Trash2 aria-hidden="true" /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <p className="px-1 text-xs text-muted-foreground">¿Alguien nuevo va a enseñar? Dale el rol de maestro en <Link href="/admin?tab=users" className="font-semibold underline underline-offset-2">Miembros</Link>.</p>
    </section>
  );
}
