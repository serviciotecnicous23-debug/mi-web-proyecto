/**
 * Planillas del curso para maestros y administración: lista de inscritos, asistencia,
 * notas, seguimiento, firmas del día, resumen con acta y ficha de inscripción. Se imprimen
 * (o se guardan como PDF) y se descargan para Excel. /planillas/ejemplo muestra un curso
 * de ejemplo con datos ficticios.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import { Link, useLocation, useRoute } from "wouter";
import {
  ArrowLeft, BarChart3, ClipboardCheck, ClipboardList, FileSpreadsheet, FileText, GraduationCap, HeartHandshake, Info,
  Loader2, Lock, Pencil, PenLine, Plus, Printer, Save, Settings2, Trash2, Users, X,
} from "lucide-react";
import "@/planillas.css";
import { Hueco, NoLlego, Pagina, Portada, Vacio } from "@/components/pagina/pagina";
import "@/components/pagina/planillas.css";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { loginUrl } from "@/lib/login-redirect";
import { isAdminRole, isTeacherOrAdminRole } from "@/lib/utils";
import { useCoursePlanillas, useSaveCourseGrades, type GradeRowInput } from "@/hooks/use-planillas";
import { AttendanceDialog } from "@/components/planillas/AttendanceDialog";
import { AllSheets, SheetView, type GradeDraft } from "@/components/planillas/sheets";
import {
  DEFAULT_OPTIONS, SHEETS, buildExampleData, downloadCsv, fmtDate, newGradeKey, rosterFor, sheetRows, slugify,
  type GradeItem, type PlanillaData, type PlanillaSession, type SheetKey, type SheetOptions,
} from "@/components/planillas/model";

const SHEET_ICONS: Record<SheetKey, typeof Users> = {
  inscritos: Users,
  asistencia: ClipboardCheck,
  notas: GraduationCap,
  seguimiento: HeartHandshake,
  firmas: PenLine,
  resumen: BarChart3,
  ficha: FileText,
};

const SHEET_HELP: Record<SheetKey, string> = {
  inscritos: "Quiénes están inscritos, con su contacto y estado. Trae renglones vacíos para anotar a mano a quien llegue nuevo.",
  asistencia: "Una columna por clase (P, T, A, J). Sale en hoja horizontal. Puedes sacarla en blanco para pasar lista a mano.",
  notas: "Las evaluaciones del curso, el promedio, la nota final y observaciones. Puedes escribir las notas aquí mismo.",
  seguimiento: "Para acompañar a cada alumno: asistencia, última vez que vino, faltas seguidas y espacio para anotar llamadas o visitas.",
  firmas: "La hoja que se pasa en el salón el día de la clase: nombre, firma y hora, más renglones para visitantes.",
  resumen: "Números del curso, la lista de clases con sus presentes y el acta de notas finales para firmar.",
  ficha: "Ficha en blanco para inscribir en persona (dos por hoja, para cortar).",
};

const PENDING_SHEETS: SheetKey[] = ["inscritos", "asistencia", "notas", "seguimiento", "firmas"];

/** Las hojas que se imprimen viven fuera de la app: al imprimir se oculta todo lo demás. */
function PrintPortal({ children }: { children: ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const div = document.createElement("div");
    div.id = "planillas-print";
    document.body.appendChild(div);
    setEl(div);
    return () => {
      div.remove();
    };
  }, []);
  return el ? createPortal(children, el) : null;
}

function initialSheet(): SheetKey {
  try {
    const hoja = new URLSearchParams(window.location.search).get("hoja");
    if (hoja && SHEETS.some((s) => s.key === hoja)) return hoja as SheetKey;
  } catch {
    /* sin parámetros */
  }
  return "inscritos";
}

function normalizeScores(scores: Record<string, string>): string {
  return JSON.stringify(
    Object.entries(scores)
      .map(([k, v]) => [k, (v || "").trim()] as const)
      .filter(([, v]) => v)
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}

function Toggle({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="pln-opcion" htmlFor={id}><span>{label}</span><Switch id={id} checked={checked} onCheckedChange={onChange} /></label>;
}

/** Una opción con su lista: cuántas columnas, de qué clase… */
function Elige({ id, label, valor, alElegir, opciones, porElegir, testId }: { id: string; label: string; valor: string; alElegir: (v: string) => void; opciones: (readonly [string, string])[]; porElegir?: string; testId?: string }) {
  return (
    <div className="pln-elige">
      <Label htmlFor={id}>{label}</Label>
      <Select value={valor} onValueChange={alElegir}>
        <SelectTrigger id={id} data-testid={testId}><SelectValue placeholder={porElegir} /></SelectTrigger>
        <SelectContent>{opciones.map(([v, texto]) => <SelectItem key={v} value={v}>{texto}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}

const unoOVarios = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

function EvaluacionesDialog({
  open, onOpenChange, items, saving, onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: GradeItem[];
  saving: boolean;
  onSave: (items: GradeItem[]) => void;
}) {
  const [list, setList] = useState<GradeItem[]>(items);
  useEffect(() => {
    if (open) setList(items.map((i) => ({ ...i })));
    // Solo al abrir: mientras está abierto, la lista es la que se va editando.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const withWeight = list.filter((i) => i.weight !== null && i.weight !== undefined && i.weight > 0).length;
  const total = list.reduce((a, i) => a + (i.weight || 0), 0);
  const mixed = withWeight > 0 && withWeight < list.length;
  const emptyLabel = list.some((i) => !i.label.trim());

  const add = () => {
    const label = `Evaluación ${list.length + 1}`;
    setList([...list, { key: newGradeKey(label, new Set(list.map((i) => i.key))), label, weight: null }]);
  };
  const update = (index: number, patch: Partial<GradeItem>) => setList(list.map((it, i) => (i === index ? { ...it, ...patch } : it)));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="pg-ventana max-w-lg">
        <DialogHeader>
          <DialogTitle>Evaluaciones del curso</DialogTitle>
          <DialogDescription>
            Son las columnas de la planilla de notas. Ponles peso en % si unas valen más que otras; si no, el promedio es simple.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2.5">
          {list.map((it, i) => (
            <div key={it.key} className="pln-evaluacion">
              <Input
                value={it.label}
                maxLength={40}
                onChange={(e) => update(i, { label: e.target.value })}
                aria-label={`Nombre de la evaluación ${i + 1}`}
                placeholder="Nombre (p. ej. Examen final)"
              />
              <div>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100}
                  value={it.weight ?? ""}
                  onChange={(e) => update(i, { weight: e.target.value === "" ? null : Math.max(0, Math.min(100, Number(e.target.value))) })}
                  aria-label={`Peso en porcentaje de ${it.label || "la evaluación"}`}
                  placeholder="Peso"
                />
                <span aria-hidden="true">%</span>
              </div>
              <button type="button" onClick={() => setList(list.filter((_, j) => j !== i))} aria-label={`Quitar ${it.label || "la evaluación"}`}>
                <Trash2 aria-hidden="true" />
              </button>
            </div>
          ))}
          {!list.length && <p className="pg-texto py-2 text-center">Sin evaluaciones: la planilla sale con columnas en blanco.</p>}
          <button type="button" className="pg-suave" data-todo="" onClick={add} disabled={list.length >= 12}>
            <Plus aria-hidden="true" /> Agregar evaluación
          </button>
          {withWeight > 0 && (
            <p className="pg-aviso" data-tono={total === 100 && !mixed ? "bien" : "ojo"}>
              Pesos: {total} %{total !== 100 ? " (lo usual es que sumen 100 %)" : ""}
              {mixed ? " · Pon peso a todas o a ninguna: si falta alguno, el promedio sale simple." : ""}
            </p>
          )}
        </div>
        <DialogFooter>
          <button type="button" className="pg-suave" onClick={() => onOpenChange(false)}>Cancelar</button>
          <button
            type="button"
            className="pg-boton"
            disabled={saving || emptyLabel}
            onClick={() => onSave(list.map((i) => ({ key: i.key, label: i.label.trim(), weight: i.weight ?? null })))}
          >
            {saving && <Loader2 className="animate-spin" aria-hidden="true" />}
            Guardar evaluaciones
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function PlanillasPage() {
  const [, params] = useRoute<{ id: string }>("/planillas/:id");
  const rawId = params?.id || "";
  const isExample = rawId === "ejemplo";
  const courseId = /^\d+$/.test(rawId) ? Number(rawId) : null;
  const { user, isLoading: authLoading, preguntarOtraVez } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const canUse = !!user && isTeacherOrAdminRole(user.role);

  const query = useCoursePlanillas(canUse && !isExample ? courseId : null);
  const [exampleData, setExampleData] = useState<PlanillaData | null>(() => (isExample ? buildExampleData() : null));
  useEffect(() => {
    if (isExample && !exampleData) setExampleData(buildExampleData());
  }, [isExample, exampleData]);
  const data = isExample ? exampleData : query.data ?? null;

  const [sheet, setSheet] = useState<SheetKey>(initialSheet);
  const [options, setOptions] = useState<SheetOptions>(DEFAULT_OPTIONS);
  // ?imprimir=todas deja listas todas las hojas para imprimir (o sacar el PDF completo).
  const [printAll, setPrintAll] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get("imprimir") === "todas";
    } catch {
      return false;
    }
  });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<GradeDraft>({});
  const [itemsOpen, setItemsOpen] = useState(false);
  const [attendanceSession, setAttendanceSession] = useState<PlanillaSession | null>(null);
  const saveGrades = useSaveCourseGrades(courseId ?? 0);

  const setOpt = <K extends keyof SheetOptions>(key: K, value: SheetOptions[K]) => setOptions((o) => ({ ...o, [key]: value }));

  // Lo que se ve y se imprime: con las notas que se están escribiendo.
  const shown = useMemo<PlanillaData | null>(() => {
    if (!data || !editing) return data;
    return {
      ...data,
      students: data.students.map((s) => {
        const d = draft[s.enrollmentId];
        return d ? { ...s, scores: d.scores, grade: d.grade, observations: d.observations } : s;
      }),
    };
  }, [data, editing, draft]);

  useEffect(() => {
    if (data) document.title = `Planillas · ${data.course.title}`;
  }, [data]);

  const selectSheet = (key: SheetKey) => {
    setSheet(key);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("hoja", key);
      window.history.replaceState(window.history.state, "", url.toString());
    } catch {
      /* no pasa nada */
    }
  };

  if (authLoading || (!isExample && canUse && courseId && query.isLoading)) return <Pagina ancho="ancha"><Hueco cuantos={3} /></Pagina>;
  if (user === undefined) return <Pagina><NoLlego alIntentar={preguntarOtraVez} /></Pagina>;
  if (!user) {
    return (
      <Pagina ancho="angosta">
        <Vacio icono={ClipboardList} titulo="Planillas del curso" principal>
          <p>Inicia sesión con tu cuenta de maestro o de la administración para ver las planillas.</p>
          <Link href={loginUrl()} className="pg-boton">Iniciar sesión</Link>
        </Vacio>
      </Pagina>
    );
  }
  if (!canUse) {
    return (
      <Pagina ancho="angosta">
        <Vacio icono={Lock} titulo="Solo para maestros" principal>
          <p>Las planillas de los cursos son para los maestros y la administración del ministerio.</p>
        </Vacio>
      </Pagina>
    );
  }
  if (!isExample && !courseId) {
    return (
      <Pagina ancho="angosta">
        <Vacio icono={ClipboardList} titulo="Curso no encontrado" principal>
          <p>Abre las planillas desde el panel del maestro o mira el curso de ejemplo.</p>
          <Link href="/planillas/ejemplo" className="pg-suave">Ver el ejemplo</Link>
        </Vacio>
      </Pagina>
    );
  }
  if (!isExample && query.error && !query.data) {
    return (
      <Pagina ancho="angosta">
        <Vacio icono={ClipboardList} titulo="No se pudieron abrir las planillas" principal>
          <p>{query.error.message}</p>
          <button type="button" className="pg-boton" onClick={() => void query.refetch()}>Intentar otra vez</button>
          <Link href="/maestro" className="pg-enlace">Volver al panel del maestro</Link>
        </Vacio>
      </Pagina>
    );
  }
  if (!data || !shown) return null;

  const roster = rosterFor(data, options.includePending);
  const sheetInfo = SHEETS.find((s) => s.key === sheet) ?? SHEETS[0];

  const doPrint = (all: boolean) => {
    const previousTitle = document.title;
    // Chrome usa el título como nombre del PDF.
    document.title = all ? `Planillas - ${data.course.title}` : `${sheetInfo.title} - ${data.course.title}`;
    flushSync(() => setPrintAll(all));
    const reset = () => {
      setPrintAll(false);
      document.title = previousTitle;
    };
    window.addEventListener("afterprint", reset, { once: true });
    window.print();
  };

  const handleCsv = () => {
    downloadCsv(`${sheet}-${slugify(data.course.title)}${isExample ? "-ejemplo" : ""}.csv`, sheetRows(sheet, shown, options));
  };

  const startEditing = () => {
    const next: GradeDraft = {};
    for (const s of data.students) next[s.enrollmentId] = { scores: { ...s.scores }, grade: s.grade || "", observations: s.observations || "" };
    setDraft(next);
    setEditing(true);
  };

  const onDraft = (enrollmentId: number, field: "grade" | "observations" | { score: string }, value: string) => {
    setDraft((d) => {
      const cur = d[enrollmentId];
      if (!cur) return d;
      if (typeof field === "object") return { ...d, [enrollmentId]: { ...cur, scores: { ...cur.scores, [field.score]: value } } };
      return { ...d, [enrollmentId]: { ...cur, [field]: value } };
    });
  };

  const saveDraft = () => {
    const rows: GradeRowInput[] = [];
    for (const s of data.students) {
      const d = draft[s.enrollmentId];
      if (!d) continue;
      const row: GradeRowInput = { enrollmentId: s.enrollmentId };
      if (normalizeScores(d.scores) !== normalizeScores(s.scores)) row.scores = d.scores;
      if ((d.grade.trim() || null) !== (s.grade || null)) row.grade = d.grade.trim() || null;
      if ((d.observations.trim() || null) !== (s.observations || null)) row.observations = d.observations.trim() || null;
      if (Object.keys(row).length > 1) rows.push(row);
    }
    if (!rows.length) {
      setEditing(false);
      toast({ title: "No había cambios en las notas" });
      return;
    }
    if (isExample) {
      setExampleData((prev) =>
        prev && {
          ...prev,
          students: prev.students.map((s) => {
            const r = rows.find((x) => x.enrollmentId === s.enrollmentId);
            if (!r) return s;
            return {
              ...s,
              scores: r.scores ? Object.fromEntries(Object.entries(r.scores).filter(([, v]) => v.trim())) : s.scores,
              grade: r.grade !== undefined ? r.grade : s.grade,
              observations: r.observations !== undefined ? r.observations : s.observations,
            };
          }),
        },
      );
      setEditing(false);
      toast({ title: "Notas cambiadas en el ejemplo", description: "Es un curso de ejemplo: no se guarda en la web." });
      return;
    }
    saveGrades.mutate(
      { rows },
      {
        onSuccess: (r) => {
          setEditing(false);
          toast({ title: "Notas guardadas", description: r.saved === 1 ? "Se actualizó 1 alumno." : `Se actualizaron ${r.saved} alumnos.` });
        },
      },
    );
  };

  const saveItems = (items: GradeItem[]) => {
    if (isExample) {
      setExampleData((prev) => prev && { ...prev, course: { ...prev.course, gradeItems: items } });
      setItemsOpen(false);
      toast({ title: "Evaluaciones cambiadas en el ejemplo", description: "Es un curso de ejemplo: no se guarda en la web." });
      return;
    }
    saveGrades.mutate(
      { items },
      {
        onSuccess: () => {
          setItemsOpen(false);
          toast({ title: "Evaluaciones guardadas" });
        },
      },
    );
  };

  const openAttendance = (value: string) => {
    const session = data.sessions.find((s) => String(s.id) === value) || null;
    if (!session) return;
    if (isExample) {
      toast({ title: "En el ejemplo no se pasa asistencia", description: "Abre las planillas de un curso tuyo para pasarla de verdad." });
      return;
    }
    setAttendanceSession(session);
  };

  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else setLocation(isAdminRole(user.role) ? "/reportes" : "/maestro");
  };

  const clases = data.sessions.map((s, i) => [String(s.id), `${i + 1}. ${fmtDate(s.sessionDate)} · ${s.title}`] as const);

  return (
    <Pagina ancho="ancha">
      <button type="button" className="pg-enlace justify-self-start" onClick={goBack} data-testid="button-planillas-back"><ArrowLeft aria-hidden="true" /> Volver</button>
      <Portada
        icono={ClipboardList}
        testId="text-planillas-course"
        titulo={data.course.title}
        texto={<>Planillas del curso · {unoOVarios(roster.length, "alumno", "alumnos")} en la lista · {unoOVarios(data.sessions.length, "clase", "clases")}{data.teacher ? ` · ${data.teacher.name}` : ""} · Datos al {fmtDate(data.generatedAt)}</>}
      >
        <button type="button" className="pg-boton" onClick={() => doPrint(false)} data-testid="button-print-sheet"><Printer aria-hidden="true" /> Imprimir o guardar PDF</button>
        <button type="button" className="pg-suave" onClick={() => doPrint(true)} data-testid="button-print-all"><Printer aria-hidden="true" /> Imprimir todas</button>
        <button type="button" className="pg-suave" onClick={handleCsv} disabled={sheet === "ficha"} data-testid="button-download-csv"><FileSpreadsheet aria-hidden="true" /> Descargar Excel</button>
      </Portada>

      {isExample && (
        <p className="pg-aviso" data-tono="ojo">
          <Info aria-hidden="true" />
          <span>
            Este es un <b>curso de ejemplo con personas inventadas</b>, para que veas cómo quedan las planillas. Las de un curso real se
            abren desde el <b>Panel del maestro</b> (botón «Planillas» del curso) o desde <b>Reportes → Cursos</b>, y se llenan solas con
            los inscritos, la asistencia y las notas de ese curso.
          </span>
        </p>
      )}

      <div role="group" aria-label="Qué planilla ver" className="pg-filtros">
        {SHEETS.map((s) => {
          const Icon = SHEET_ICONS[s.key];
          return <button key={s.key} type="button" aria-pressed={sheet === s.key} onClick={() => selectSheet(s.key)} data-testid={`tab-planilla-${s.key}`}><Icon className="size-4.5" aria-hidden="true" />{s.label}</button>;
        })}
      </div>

      <section className="pg-tarjeta" aria-label="Opciones de la planilla">
        <p>{SHEET_HELP[sheet]}</p>
        {sheet !== "resumen" && sheet !== "ficha" && (
          <div className="pln-opciones">
            {PENDING_SHEETS.includes(sheet) && (
              <Toggle id="op-pendientes" label="Incluir solicitudes por aprobar" checked={options.includePending} onChange={(v) => setOpt("includePending", v)} />
            )}
            {sheet === "inscritos" && (
              <Toggle id="op-contacto" label="Mostrar teléfono y correo" checked={options.showContact} onChange={(v) => setOpt("showContact", v)} />
            )}
            {(sheet === "asistencia" || sheet === "notas") && (
              <Toggle id="op-blanco" label="En blanco (para llenar a mano)" checked={options.blank} onChange={(v) => setOpt("blank", v)} />
            )}
            {sheet === "asistencia" && (
              <Elige id="op-extra" label="Columnas extra" valor={String(options.extraColumns)} alElegir={(v) => setOpt("extraColumns", Number(v))} opciones={[0, 2, 4, 6, 8, 10, 12].map((n) => [String(n), String(n)])} />
            )}
            {sheet === "asistencia" && clases.length > 0 && (
              <Elige id="op-pasar" label="Pasar asistencia de" valor="" alElegir={openAttendance} opciones={clases} porElegir="Elige la clase…" testId="select-pass-attendance" />
            )}
            {sheet === "firmas" && (
              <>
                <Elige id="op-clase" label="Clase" valor={options.firmasSessionId === null ? "blanco" : String(options.firmasSessionId)} alElegir={(v) => setOpt("firmasSessionId", v === "blanco" ? null : Number(v))} opciones={[["blanco", "Fecha y tema en blanco"], ...clases]} />
                <Elige id="op-visitas" label="Renglones para visitantes" valor={String(options.firmasExtraRows)} alElegir={(v) => setOpt("firmasExtraRows", Number(v))} opciones={[0, 4, 6, 10, 15].map((n) => [String(n), String(n)])} />
              </>
            )}
          </div>
        )}
        {sheet === "notas" && (
          <div className="pln-botones">
            {editing ? (
              <>
                <button type="button" className="pg-boton" onClick={saveDraft} disabled={saveGrades.isPending} data-testid="button-save-grades">
                  {saveGrades.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />} Guardar notas
                </button>
                <button type="button" className="pg-suave" onClick={() => setEditing(false)}><X aria-hidden="true" /> Cancelar</button>
              </>
            ) : (
              <button type="button" className="pg-suave" onClick={startEditing} disabled={!roster.length} data-testid="button-edit-grades"><Pencil aria-hidden="true" /> Escribir notas</button>
            )}
            <button type="button" className="pg-suave" onClick={() => setItemsOpen(true)} disabled={editing} data-testid="button-grade-items"><Settings2 aria-hidden="true" /> Evaluaciones ({data.course.gradeItems.length})</button>
          </div>
        )}
      </section>

      <div className="pln-papel" data-testid="planilla-preview" tabIndex={0} role="region" aria-label={sheetInfo.title}>
        <SheetView
          sheet={sheet}
          data={shown}
          options={options}
          editing={editing && sheet === "notas"}
          draft={draft}
          onDraft={onDraft}
        />
      </div>
      <p className="pg-texto text-center">Consejo: en la ventana de imprimir elige «Guardar como PDF» para quedarte con el archivo o mandarlo por WhatsApp.</p>

      <PrintPortal>
        {printAll ? (
          <AllSheets data={shown} options={options} keys={SHEETS.map((s) => s.key)} />
        ) : (
          <SheetView sheet={sheet} data={shown} options={options} />
        )}
      </PrintPortal>

      {!isExample && courseId && (
        <AttendanceDialog
          courseId={courseId}
          session={attendanceSession}
          open={!!attendanceSession}
          onOpenChange={(open) => {
            if (!open) setAttendanceSession(null);
          }}
        />
      )}
      <EvaluacionesDialog
        open={itemsOpen}
        onOpenChange={setItemsOpen}
        items={data.course.gradeItems}
        saving={saveGrades.isPending}
        onSave={saveItems}
      />
    </Pagina>
  );
}
