// «Para revisar» de la Administración: las actividades del nivel que los alumnos registraron (en el Nivel 2, las
// conversaciones de evangelismo y los servicios; en el Nivel 3, la práctica, la enseñanza grabada y la consolidación; en
// el Nivel 4, la práctica y el sermón, que se evalúa con la rúbrica; en el Nivel 5, el proyecto final: se programa su
// defensa y la evalúan 2 profesores). Se confirman o se devuelven con un motivo; el alumno recibe un aviso. Lo suyo lo
// confirma solo la Administración (9-dic), y queda marcado en el historial.
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, CheckCircle2, ChevronRight, ExternalLink, GraduationCap, HandHeart, HeartHandshake, MessageCircleHeart, Mic, Sprout, Undo2, Video, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  APRUEBA_PROYECTO, APRUEBA_SERMON, NOMBRE_ACTIVIDAD, PASOS_CONSOLIDACION, PAUTAS_ENSENANZA, PROFESORES_DEFENSA, RUBRICA_PROYECTO, RUBRICA_SERMON,
  cuandoDefensa, horasDe, horasTexto, type ActividadRevision, type DefensaProyecto, type TipoActividad,
} from "@shared/academia-actividades";
import { revisarActividad, useActividadesPanel, type RevisionActividad } from "@/components/academia/api";
import { AvisoLoSuyo, DeQuien, GrupoPendientes } from "@/components/academia/revision";
import { hace } from "@/components/academia/seguimiento";

const dia = (s: string) => new Date(`${s}T12:00:00`).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
const ICONO: Record<TipoActividad, LucideIcon> = {
  evangelismo: MessageCircleHeart,
  servicio: HandHeart,
  practica: HeartHandshake,
  ensenanza: Video,
  consolidacion: Sprout,
  sermon: Mic,
  proyecto: GraduationCap,
};
const hoyLocal = () => new Date().toLocaleDateString("en-CA");
const TEXTO_PASO = new Map<string, string>(PASOS_CONSOLIDACION.map((p) => [p.id, p.texto]));
const sitioDe = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

function Dato({ t, children }: { t: string; children: React.ReactNode }) {
  return <div><dt className="inline text-muted-foreground">{t}: </dt><dd className="inline">{children}</dd></div>;
}

function Datos({ a }: { a: ActividadRevision }) {
  switch (a.tipo) {
    case "servicio":
      return (
        <>
          <Dato t="Ministerio">{a.lugar}</Dato>
          <Dato t="Líder">{a.lider}</Dato>
          <Dato t="Desde">{dia(a.fecha)}{a.hasta ? ` hasta el ${dia(a.hasta)}` : " (sigue sirviendo)"}</Dato>
        </>
      );
    case "practica":
      return (
        <>
          <Dato t="Ministerio o lugar">{a.lugar}</Dato>
          <Dato t="Supervisó">{a.lider}</Dato>
          <Dato t={a.hasta ? "Período" : "Fecha"}>{dia(a.fecha)}{a.hasta ? ` al ${dia(a.hasta)}` : ""}</Dato>
          <Dato t="Horas">{horasTexto(a.horas ?? 0)}</Dato>
        </>
      );
    case "ensenanza":
      return (
        <>
          <Dato t="Pasaje y tema">{a.titulo}</Dato>
          <Dato t="Grabada">{dia(a.fecha)}{a.lugar ? ` · ${a.lugar}` : ""}</Dato>
          {a.enlace && (
            <Dato t="Grabación">
              <a href={a.enlace} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ac-pri-texto hover:underline" data-testid="actividad-enlace">
                Abrir <ExternalLink className="w-3.5 h-3.5" /> <span className="text-muted-foreground">({sitioDe(a.enlace)})</span>
              </a>
            </Dato>
          )}
        </>
      );
    case "sermon":
      return (
        <>
          <Dato t="Pasaje y tema">{a.titulo}</Dato>
          <Dato t={a.lider ? "Predicado en vivo" : "Grabado"}>{dia(a.fecha)}{a.lugar ? ` · ${a.lugar}` : ""}</Dato>
          {a.lider && <Dato t="Lo escuchó">{a.lider}</Dato>}
          {a.enlace && (
            <Dato t="Grabación">
              <a href={a.enlace} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ac-pri-texto hover:underline" data-testid="actividad-enlace">
                Abrir <ExternalLink className="w-3.5 h-3.5" /> <span className="text-muted-foreground">({sitioDe(a.enlace)})</span>
              </a>
            </Dato>
          )}
          {a.nota != null && <Dato t="Nota">{a.nota} de 100{a.evaluacion ? ` (evaluó ${a.evaluacion.evaluador})` : ""}</Dato>}
        </>
      );
    case "proyecto":
      return (
        <>
          <Dato t="Plan">{a.titulo}</Dato>
          <Dato t="Lo revisó">{a.lider}</Dato>
          <Dato t="Terminado">{dia(a.fecha)}</Dato>
          {a.enlace && (
            <Dato t="Plan escrito">
              <a href={a.enlace} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ac-pri-texto hover:underline" data-testid="actividad-enlace">
                Abrir <ExternalLink className="w-3.5 h-3.5" /> <span className="text-muted-foreground">({sitioDe(a.enlace)})</span>
              </a>
            </Dato>
          )}
          {a.defensa && (
            <Dato t="Defensa">
              {cuandoDefensa(a.defensa)}, {a.defensa.lugar ? `en ${a.defensa.lugar}` : "en línea"}, ante {a.defensa.profesores.join(" y ")}
              {a.defensa.enlace && <> · <a href={a.defensa.enlace} target="_blank" rel="noopener noreferrer" className="text-ac-pri-texto hover:underline">enlace</a></>}
            </Dato>
          )}
          {a.nota != null && (
            <Dato t="Nota">
              {a.nota} de 100{a.defensa?.evaluaciones ? ` (${a.defensa.evaluaciones.map((e) => `${e.evaluador}: ${e.nota}`).join("; ")})` : ""}
            </Dato>
          )}
        </>
      );
    case "consolidacion":
      return (
        <>
          <Dato t="Acompañó a">{a.persona}</Dato>
          <Dato t="Coordinó">{a.lider}</Dato>
          <Dato t="Desde">{dia(a.fecha)}{a.hasta ? ` hasta el ${dia(a.hasta)}` : " (sigue acompañándolo)"}</Dato>
          {a.pasos && <Dato t="Pasos">{a.pasos.map((p) => TEXTO_PASO.get(p) ?? p).join(" · ")}</Dato>}
        </>
      );
    default:
      return (
        <>
          <Dato t="Con">{a.persona}</Dato>
          <Dato t="Fecha">{dia(a.fecha)}</Dato>
          {a.resultado && <Dato t="Cómo terminó">{a.resultado}</Dato>}
        </>
      );
  }
}

/** La evaluación de un sermón con la rúbrica de Homilética II: los puntos de cada criterio, quién evaluó y qué mejorar. */
function EvaluarSermon({ ocupado, alGuardar }: { ocupado: boolean; alGuardar: (c: RevisionActividad) => void }) {
  const [puntos, setPuntos] = useState<Record<string, string>>({});
  const [evaluador, setEvaluador] = useState("");
  const [comentario, setComentario] = useState("");
  const valores = RUBRICA_SERMON.map((c) => {
    const t = (puntos[c.id] ?? "").trim();
    const v = t === "" ? NaN : Number(t);
    return { c, v, bien: Number.isInteger(v) && v >= 0 && v <= c.max };
  });
  const completa = valores.every((x) => x.bien);
  const total = valores.reduce((s, x) => s + (x.bien ? x.v : 0), 0);
  const aprueba = completa && total >= APRUEBA_SERMON;
  const listo = completa && evaluador.trim().length >= 3 && (aprueba || comentario.trim().length >= 5);
  return (
    <div className="pa-hueco space-y-2.5" data-testid="evaluar-sermon">
      <p className="text-sm font-semibold">La rúbrica (se aprueba con {APRUEBA_SERMON} de 100)</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {valores.map(({ c, bien }) => (
          <label key={c.id} className="flex items-center justify-between gap-2 text-sm" title={c.texto}>
            <span>{c.corto}</span>
            <span className="flex items-center gap-1.5">
              <Input
                inputMode="numeric"
                value={puntos[c.id] ?? ""}
                onChange={(e) => setPuntos({ ...puntos, [c.id]: e.target.value })}
                className={`w-16 text-right ${puntos[c.id] && !bien ? "border-ac-mal-b" : ""}`}
                aria-label={`${c.corto}, de 0 a ${c.max}`}
                data-testid={`rubrica-${c.id}`}
              />
              <span className="text-muted-foreground tabular-nums">/ {c.max}</span>
            </span>
          </label>
        ))}
      </div>
      <p className="text-sm font-semibold" data-testid="rubrica-total">
        Total: {total} de 100 {completa ? (aprueba ? "· aprobado" : `· no alcanza (${APRUEBA_SERMON})`) : ""}
      </p>
      <Input value={evaluador} onChange={(e) => setEvaluador(e.target.value)} placeholder="Qué maestro lo evaluó" maxLength={80} data-testid="rubrica-evaluador" />
      <Input
        value={comentario}
        onChange={(e) => setComentario(e.target.value)}
        placeholder={aprueba || !completa ? "Un comentario (opcional)" : "Qué debe mejorar"}
        maxLength={400}
        data-testid="rubrica-comentario"
      />
      <div className="pa-botones">
        <button type="button" className="pa-boton" data-principal="" disabled={ocupado || !listo} onClick={() => alGuardar({ accion: "evaluar", motivo: comentario, rubrica: puntos, evaluador })} data-testid="rubrica-guardar">
          Guardar la evaluación
        </button>
      </div>
    </div>
  );
}

/** La defensa del proyecto final: cuándo, dónde (en persona o en línea) y ante qué 2 profesores. */
function ProgramarDefensa({ antes, ocupado, alGuardar, alCancelar }: {
  antes: DefensaProyecto | null;
  ocupado: boolean;
  alGuardar: (c: RevisionActividad) => void;
  alCancelar?: () => void;
}) {
  const [fecha, setFecha] = useState(antes?.fecha ?? "");
  const [hora, setHora] = useState(antes?.hora ?? "19:00");
  const [lugar, setLugar] = useState(antes?.lugar ?? "");
  const [enlace, setEnlace] = useState(antes?.enlace ?? "");
  const [p1, setP1] = useState(antes?.profesores[0] ?? "");
  const [p2, setP2] = useState(antes?.profesores[1] ?? "");
  const listo = !!fecha && /^\d{2}:\d{2}$/.test(hora) && (lugar.trim().length >= 3 || enlace.trim().startsWith("https://")) && p1.trim().length >= 3 && p2.trim().length >= 3;
  return (
    <div className="pa-hueco space-y-2.5" data-testid="programar-defensa">
      <p className="text-sm font-semibold">{antes ? "Cambiar la defensa" : "Programar la defensa"} (hora de Texas)</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="text-sm">
          <span className="block text-muted-foreground">Fecha</span>
          <Input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="mt-1" data-testid="defensa-fecha" />
        </label>
        <label className="text-sm">
          <span className="block text-muted-foreground">Hora</span>
          <Input type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="mt-1" data-testid="defensa-hora" />
        </label>
        <label className="text-sm">
          <span className="block text-muted-foreground">Dónde (si es en persona)</span>
          <Input value={lugar} onChange={(e) => setLugar(e.target.value)} maxLength={80} placeholder="La iglesia, el salón…" className="mt-1" data-testid="defensa-lugar" />
        </label>
        <label className="text-sm">
          <span className="block text-muted-foreground">Enlace (si es en línea)</span>
          <Input type="url" value={enlace} onChange={(e) => setEnlace(e.target.value)} maxLength={300} placeholder="https://…" className="mt-1" data-testid="defensa-enlace" />
        </label>
        <label className="text-sm">
          <span className="block text-muted-foreground">Profesor 1</span>
          <Input value={p1} onChange={(e) => setP1(e.target.value)} maxLength={80} className="mt-1" data-testid="defensa-profesor-1" />
        </label>
        <label className="text-sm">
          <span className="block text-muted-foreground">Profesor 2</span>
          <Input value={p2} onChange={(e) => setP2(e.target.value)} maxLength={80} className="mt-1" data-testid="defensa-profesor-2" />
        </label>
      </div>
      <div className="pa-botones">
        {alCancelar && <button type="button" className="pa-boton" data-quieto="" onClick={alCancelar}>Cancelar</button>}
        <button
          type="button"
          className="pa-boton"
          data-principal=""
          disabled={ocupado || !listo}
          onClick={() => alGuardar({ accion: "programar", motivo: "", fecha, hora, lugar, enlace, profesores: [p1, p2] })}
          data-testid="defensa-guardar"
        >
          {antes ? "Guardar el cambio" : "Programar la defensa"}
        </button>
      </div>
    </div>
  );
}

/** La evaluación del proyecto después de la defensa: los 2 profesores con la rúbrica; la nota es el promedio. */
function EvaluarProyecto({ profesores, ocupado, alGuardar }: { profesores: string[]; ocupado: boolean; alGuardar: (c: RevisionActividad) => void }) {
  const [nombres, setNombres] = useState<string[]>(Array.from({ length: PROFESORES_DEFENSA }, (_, i) => profesores[i] ?? ""));
  const [puntos, setPuntos] = useState<Record<string, string>[]>(Array.from({ length: PROFESORES_DEFENSA }, () => ({})));
  const [comentario, setComentario] = useState("");
  const totales = puntos.map((ps) => {
    const vals = RUBRICA_PROYECTO.map((c) => {
      const t = (ps[c.id] ?? "").trim();
      const v = t === "" ? NaN : Number(t);
      return Number.isInteger(v) && v >= 0 && v <= c.max ? v : null;
    });
    return { completa: vals.every((v) => v != null), total: vals.reduce<number>((s, v) => s + (v ?? 0), 0) };
  });
  const completa = totales.every((t) => t.completa) && nombres.every((n) => n.trim().length >= 3);
  const nota = Math.round(totales.reduce((s, t) => s + t.total, 0) / PROFESORES_DEFENSA);
  const aprueba = completa && nota >= APRUEBA_PROYECTO;
  const listo = completa && (aprueba || comentario.trim().length >= 5);
  return (
    <div className="pa-hueco space-y-2.5" data-testid="evaluar-proyecto">
      <p className="text-sm font-semibold">La evaluación de los {PROFESORES_DEFENSA} profesores (la nota es el promedio; se aprueba con {APRUEBA_PROYECTO})</p>
      <div className="grid gap-3 md:grid-cols-2">
        {nombres.map((nombre, i) => (
          <div key={i} className="pa-hueco space-y-1.5">
            <Input
              value={nombre}
              onChange={(e) => setNombres(nombres.map((x, j) => (j === i ? e.target.value : x)))}
              placeholder={`Profesor ${i + 1}`}
              maxLength={80}
              data-testid={`proyecto-profesor-${i + 1}`}
            />
            {RUBRICA_PROYECTO.map((c) => (
              <label key={c.id} className="flex items-center justify-between gap-2 text-sm" title={c.texto}>
                <span>{c.corto}</span>
                <span className="flex items-center gap-1.5">
                  <Input
                    inputMode="numeric"
                    value={puntos[i][c.id] ?? ""}
                    onChange={(e) => setPuntos(puntos.map((ps, j) => (j === i ? { ...ps, [c.id]: e.target.value } : ps)))}
                    className="w-16 text-right"
                    aria-label={`Profesor ${i + 1}, ${c.corto}, de 0 a ${c.max}`}
                    data-testid={`proyecto-${i + 1}-${c.id}`}
                  />
                  <span className="text-muted-foreground tabular-nums">/ {c.max}</span>
                </span>
              </label>
            ))}
            <p className="text-sm font-semibold">Total: {totales[i].total} de 100</p>
          </div>
        ))}
      </div>
      <p className="text-sm font-semibold" data-testid="proyecto-nota">
        Nota: {completa ? `${nota} de 100 ${aprueba ? "· aprobado" : `· no alcanza (${APRUEBA_PROYECTO})`}` : "falta completar la rúbrica"}
      </p>
      <Input
        value={comentario}
        onChange={(e) => setComentario(e.target.value)}
        placeholder={aprueba || !completa ? "Un comentario (opcional)" : "Qué debe mejorar"}
        maxLength={400}
        data-testid="proyecto-comentario"
      />
      <div className="pa-botones"><button
        type="button"
        className="pa-boton"
        data-principal=""
        disabled={ocupado || !listo}
        onClick={() => alGuardar({ accion: "evaluar", motivo: comentario, evaluaciones: nombres.map((evaluador, i) => ({ evaluador, rubrica: puntos[i] })) })}
        data-testid="proyecto-guardar"
      >
        Guardar la evaluación
      </button></div>
    </div>
  );
}

function TarjetaActividad({ a, puedeRevisar, propia = false }: { a: ActividadRevision; puedeRevisar: boolean; propia?: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [devolviendo, setDevolviendo] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [horas, setHoras] = useState(a.horas == null ? "" : horasTexto(a.horas));
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const esEnsenanza = a.tipo === "ensenanza";
  const esSermon = a.tipo === "sermon";
  const esProyecto = a.tipo === "proyecto";
  const [cambiando, setCambiando] = useState(false);
  const enviar = async (cuerpo: RevisionActividad) => {
    setOcupado(true);
    setError(null);
    try {
      const r = await revisarActividad(a.id, cuerpo);
      toast({
        title:
          cuerpo.accion === "programar"
            ? "Defensa programada"
            : cuerpo.accion === "evaluar"
            ? `${esProyecto ? "Proyecto" : "Sermón"} evaluado: ${r.nota} de 100`
            : cuerpo.accion === "confirmar"
              ? esEnsenanza
                ? "Enseñanza aprobada"
                : "Actividad confirmada"
              : "Actividad devuelta",
        description: r.nivelCompleto ? `${a.alumno.nombre} completó el Nivel ${a.nivel}.` : `${a.alumno.nombre} recibe un aviso.`,
      });
      void qc.invalidateQueries({ queryKey: ["academia", "direccion"] });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };
  const decidir = (accion: "confirmar" | "rechazar") =>
    enviar({ accion, motivo: accion === "rechazar" ? motivo : "", ...(accion === "confirmar" && a.tipo === "practica" ? { horas } : {}) });
  const Icono = ICONO[a.tipo] ?? MessageCircleHeart;
  const horasValidas = a.tipo !== "practica" || (() => {
    const h = horasDe(horas);
    return h != null && h <= (a.horas ?? 0);
  })();
  return (
    <article className="glass-card p-3.5 sm:p-5 space-y-3" data-testid="tarjeta-actividad" data-actividad={a.id} data-tipo={a.tipo}>
      <header className="flex items-center gap-3">
        <DeQuien alumno={a.alumno}><Icono className="w-3.5 h-3.5 inline -mt-0.5 mr-1 text-ac-pri-texto" aria-hidden="true" />{NOMBRE_ACTIVIDAD[a.tipo] ?? "Actividad"} · Nivel {a.nivel} · {hace(a.creada)}</DeQuien>
        {a.estado === "confirmada" && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-ac-bien-f text-ac-bien-t">
            <CheckCircle2 className="w-3.5 h-3.5" /> {esEnsenanza ? "Aprobada" : esSermon || esProyecto ? "Aprobado" : "Confirmada"}
          </span>
        )}
        {a.estado === "rechazada" && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-ac-mal-f text-ac-mal-t">
            <Undo2 className="w-3.5 h-3.5" /> {esSermon || esProyecto ? (a.nota != null ? "No alcanzó" : "Devuelto") : "Devuelta"}
          </span>
        )}
      </header>
      <dl className="pa-hueco grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2">
        <Datos a={a} />
      </dl>
      <p className="text-[15px] whitespace-pre-line">{a.detalle}</p>
      {esEnsenanza && a.estado === "pendiente" && (
        <div className="pa-hueco text-sm">
          <p className="font-semibold">Para aprobarla, revisa que:</p>
          <ul className="mt-1 list-disc pl-5 text-muted-foreground space-y-0.5">{PAUTAS_ENSENANZA.map((p) => <li key={p}>{p}.</li>)}</ul>
        </div>
      )}
      {a.motivo && a.estado !== "pendiente" && <p className="text-sm text-muted-foreground">Motivo: {a.motivo}</p>}
      {a.estado === "pendiente" && puedeRevisar && (
        devolviendo ? (
          <div className="space-y-2">
            <Input value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Por qué la devuelves (el alumno lo recibe)" maxLength={400} data-testid="actividad-motivo" />
            <div className="pa-botones">
              <button type="button" className="pa-boton" data-quieto="" onClick={() => setDevolviendo(false)}>Cancelar</button>
              <button type="button" className="pa-boton" data-principal="" data-tono="atender" disabled={ocupado || motivo.trim().length < 5} onClick={() => decidir("rechazar")} data-testid="actividad-devolver-enviar"><Undo2 aria-hidden="true" /> Devolver</button>
            </div>
          </div>
        ) : esProyecto ? (
          <div className="space-y-2">
            {!a.defensa || cambiando ? (
              <ProgramarDefensa antes={a.defensa} ocupado={ocupado} alGuardar={(c) => { setCambiando(false); void enviar(c); }} alCancelar={a.defensa ? () => setCambiando(false) : undefined} />
            ) : (
              <>
                {a.defensa.fecha <= hoyLocal() ? (
                  <EvaluarProyecto profesores={a.defensa.profesores} ocupado={ocupado} alGuardar={enviar} />
                ) : (
                  <p className="text-sm text-muted-foreground">Se evalúa después de la defensa, {cuandoDefensa(a.defensa)}.</p>
                )}
                <div className="pa-botones"><button type="button" className="pa-boton" disabled={ocupado} onClick={() => setCambiando(true)} data-testid="defensa-cambiar">Cambiar la defensa</button></div>
              </>
            )}
            <div className="pa-botones"><button type="button" className="pa-boton" disabled={ocupado} onClick={() => setDevolviendo(true)} data-testid="actividad-devolver"><Undo2 aria-hidden="true" /> Devolver sin evaluar</button></div>
          </div>
        ) : esSermon ? (
          <div className="space-y-2">
            <EvaluarSermon ocupado={ocupado} alGuardar={enviar} />
            <p className="text-xs text-muted-foreground">Si el enlace no abre, devuélvelo sin evaluar.</p>
            <div className="pa-botones"><button type="button" className="pa-boton" disabled={ocupado} onClick={() => setDevolviendo(true)} data-testid="actividad-devolver"><Undo2 aria-hidden="true" /> Devolver sin evaluar</button></div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {a.tipo === "practica" && (
              <label className="flex items-center justify-between gap-3 text-sm font-semibold sm:justify-start">
                Horas que confirmas
                <Input inputMode="decimal" value={horas} onChange={(e) => setHoras(e.target.value)} className="h-11 w-24 rounded-xl text-center font-bold" data-testid="actividad-horas" />
              </label>
            )}
            <div className="pa-botones">
              <button type="button" className="pa-boton" disabled={ocupado} onClick={() => setDevolviendo(true)} data-testid="actividad-devolver"><Undo2 aria-hidden="true" /> Devolver</button>
              <button type="button" className="pa-boton" data-principal="" disabled={ocupado || !horasValidas} onClick={() => decidir("confirmar")} data-testid="actividad-confirmar">
                <Check aria-hidden="true" /> {esEnsenanza ? "Aprobar" : "Confirmar"}
              </button>
            </div>
          </div>
        )
      )}
      {a.estado === "pendiente" && !puedeRevisar && <p className="text-xs text-muted-foreground">Es tuya: la confirma la Administración.</p>}
      {a.estado === "pendiente" && puedeRevisar && propia && <AvisoLoSuyo />}
      {error && <p className="text-sm text-ac-pri-texto" role="alert">{error}</p>}
    </article>
  );
}

export function ActividadesPorConfirmar({ puede, propia }: { puede: (userId: number) => boolean; propia: (userId: number) => boolean }) {
  const q = useActividadesPanel();
  if (q.isLoading) return <p className="text-muted-foreground">Cargando las actividades…</p>;
  if (!q.data) return <p className="text-sm text-ac-mal-t">{q.error?.message ?? "No se pudieron cargar las actividades."}</p>;
  const { pendientes, recientes } = q.data;
  return (
    <>
      <GrupoPendientes
        id="actividades-por-confirmar"
        testId="actividades-por-confirmar"
        titulo="Actividades por confirmar"
        n={pendientes.length}
        vacio="Nada por confirmar."
        corto="Confírmalas si son verdaderas (pregúntale al líder que el alumno nombra) o devuélvelas con un motivo."
        mas={{ pregunta: "Qué se confirma en cada nivel", texto: <>
          Lo que piden los niveles además de sus materias: en el Nivel 2, las conversaciones de evangelismo y el servicio (cuenta cuando lo confirmas y se
          cumplen sus 28 días); en el Nivel 3, las horas de práctica, la enseñanza grabada y la consolidación de un nuevo creyente; en el Nivel 4, las horas
          de práctica y el sermón, que se evalúa con la rúbrica de Homilética II (se aprueba con {APRUEBA_SERMON}); en el Nivel 5, el proyecto final: programa su
          defensa y, después de ella, pon la evaluación de los {PROFESORES_DEFENSA} profesores. La práctica se puede confirmar con menos horas.
        </> }}
      >
        {pendientes.map((a) => <TarjetaActividad key={a.id} a={a} puedeRevisar={puede(a.alumno.userId)} propia={propia(a.alumno.userId)} />)}
      </GrupoPendientes>
      {recientes.length > 0 && (
        <details className="group space-y-2.5">
          <summary className="pa-tarea cursor-pointer list-none [&::-webkit-details-marker]:hidden">
            <i aria-hidden="true"><CheckCircle2 /></i>
            <span><b>Actividades revisadas hace poco</b><small>{recientes.length} {recientes.length === 1 ? "actividad" : "actividades"}</small></span>
            <ChevronRight className="transition group-open:rotate-90" aria-hidden="true" />
          </summary>
          {recientes.map((a) => <TarjetaActividad key={a.id} a={a} puedeRevisar={false} />)}
        </details>
      )}
    </>
  );
}
