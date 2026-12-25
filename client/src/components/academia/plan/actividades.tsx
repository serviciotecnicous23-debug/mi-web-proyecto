// Las actividades del nivel (server/academia-actividades.ts): en el Nivel 2, las conversaciones de evangelismo y el
// servicio en un ministerio; en el Nivel 3, las horas de práctica, la enseñanza grabada y la consolidación de un nuevo
// creyente; en el Nivel 4, las horas de práctica y el sermón, que se evalúa con la rúbrica; en el Nivel 5, el proyecto
// final con su defensa, y el acompañamiento de 2 personas en su Nivel 1 (que cuenta la academia). Cada una va en su
// tarjeta (25-dic-2026): qué se hace, cómo va, lo registrado y su botón. El alumno las registra aquí y la Administración
// las confirma; la que vuelve se corrige partiendo de lo que ya tenía.
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarClock, Check, CheckCircle2, ChevronDown, Clock, ExternalLink, Footprints, Lock, PencilLine, Plus, Trash2, Undo2, Users } from "lucide-react";
import {
  APRUEBA_PROYECTO, APRUEBA_SERMON, MINUTOS_ENSENANZA, MINUTOS_SERMON, PARTES_PLAN, PASOS_CONSOLIDACION, PASOS_MINIMOS, PAUTAS_ENSENANZA,
  PROFESORES_DEFENSA, RUBRICA_PROYECTO, RUBRICA_SERMON, cuandoDefensa, detalleAcompanar, detalleConsolidacion, detalleEnsenanza, detalleEvangelismo,
  detallePractica, detalleProyecto, detalleSermon, detalleServicio, horasTexto, tiposDe, type ActividadVista, type ActividadesNivel, type TipoActividad,
} from "@shared/academia-actividades";
import { actividadDevuelta, actividadEnEspera } from "@shared/academia-plan";
import { borrarActividad, pedirAcompanados, useActividades } from "@/components/academia/api";
import { CabezaParte } from "@/components/academia/materia/partes";
import { VentanaActividad, camposDe, type CamposActividad } from "@/components/academia/plan/formulario-actividad";
import { ICONO_PLAN } from "@/components/academia/plan/pasos";
import { Tramos } from "@/components/academia/salon/piezas";
import { BarraAvance } from "@/components/academia/ui";
import { useConfirmar } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import "@/components/academia/salon/salon.css";
import "@/components/academia/materia/materia.css";
import "./plan.css";

const dia = (s: string) => new Date(`${s}T12:00:00`).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
const TEXTO_PASO = new Map<string, string>(PASOS_CONSOLIDACION.map((p) => [p.id, p.texto]));
const sitioDe = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

// ---------------------------------------------------------------- lo registrado

function Estado({ a }: { a: ActividadVista }) {
  if (a.estado === "confirmada") {
    return (
      <span className="sa-chip" data-tono="bien">
        <CheckCircle2 aria-hidden /> <span>{a.tipo === "ensenanza" ? "Aprobada" : a.tipo === "sermon" || a.tipo === "proyecto" ? "Aprobado" : "Confirmada"}</span>
      </span>
    );
  }
  if (a.estado === "rechazada") {
    return (
      <span className="sa-chip" data-tono="mal">
        <Undo2 aria-hidden /> <span>{a.tipo === "sermon" || a.tipo === "proyecto" ? (a.nota != null ? "Evaluado: no alcanzó" : "Devuelto") : "Devuelta"}</span>
      </span>
    );
  }
  return (
    <span className="sa-chip" data-tono="oro">
      <Clock aria-hidden />{" "}
      <span>{a.tipo === "proyecto" ? (a.defensa ? "Defensa programada" : "Por programar la defensa") : a.tipo === "sermon" ? "Por evaluar" : a.tipo === "ensenanza" ? "Por revisar" : "Por confirmar"}</span>
    </span>
  );
}

const Enlace = ({ url, children }: { url: string; children: ReactNode }) => (
  <a href={url} target="_blank" rel="noopener noreferrer" className="pl-fuera"><ExternalLink aria-hidden /> <span>{children}</span> <span>({sitioDe(url)})</span></a>
);

const Puntos = ({ criterios, de, etiqueta }: { criterios: readonly { id: string; corto: string; max: number }[]; /** Los que sacó (sin esto, los que vale cada uno). */ de?: Record<string, number>; etiqueta: string }) => (
  <ul className="pl-puntos" aria-label={etiqueta}>
    {criterios.map((c) => (
      <li key={c.id} data-puntos={de ? true : undefined} style={de ? ({ "--parte": (de[c.id] ?? 0) / c.max } as CSSProperties) : undefined}>
        <span>{c.corto}</span> <b>{de ? `${de[c.id]} de ${c.max}` : c.max}</b>
      </li>
    ))}
  </ul>
);

/** La defensa del proyecto final: cuándo, dónde y ante quiénes; después, la nota de cada profesor y el promedio. */
function DefensaProyecto({ a }: { a: ActividadVista }) {
  const d = a.defensa;
  if (!d) return null;
  return (
    <div data-testid="proyecto-defensa">
      <p className="pl-defensa">
        <CalendarClock aria-hidden />
        <span>
          <strong>{`Defensa ${cuandoDefensa(d)}`}</strong>
          <small>
            <span>{d.lugar ? `En persona: ${d.lugar}` : "En línea"}</span> · <span>{`Profesores: ${d.profesores.join(" · ")}`}</span>
          </small>
        </span>
      </p>
      {d.enlace && <p className="mt-1.5"><Enlace url={d.enlace}>Entrar a la reunión</Enlace></p>}
      {d.evaluaciones && a.nota != null && (
        <>
          <p className="mt-2"><strong>{`${a.nota} de 100`}</strong> · <span>{a.nota >= APRUEBA_PROYECTO ? "Aprobado" : `Se aprueba con ${APRUEBA_PROYECTO}`}</span> · <span>El promedio de los dos profesores</span></p>
          {d.evaluaciones.map((e) => (
            <div key={e.evaluador} className="mt-2">
              <p><small>{`${e.evaluador}: ${e.nota} de 100`}</small></p>
              <Puntos criterios={RUBRICA_PROYECTO} de={e.rubrica} etiqueta="Los puntos de cada criterio" />
            </div>
          ))}
        </>
      )}
    </div>
  );
}

/** Lo que se lee de cada una: de qué es, y después cuándo. */
function datosDe(a: ActividadVista): { titulo: string; lineas: string[] } {
  const cuando = dia(a.fecha);
  const desde = a.hasta ? `Desde el ${cuando} hasta el ${dia(a.hasta)}` : `Desde el ${cuando}`;
  switch (a.tipo) {
    case "servicio":
      return { titulo: a.lugar ?? "", lineas: [desde, `Líder: ${a.lider}`] };
    case "practica":
      return { titulo: a.lugar ?? "", lineas: [a.horas === 1 ? "1 hora" : `${horasTexto(a.horas ?? 0)} horas`, a.hasta ? desde : cuando, `Supervisó: ${a.lider}`] };
    case "consolidacion":
      return { titulo: a.persona ?? "", lineas: [desde, `Coordinó: ${a.lider}`] };
    case "ensenanza":
      return { titulo: a.titulo ?? "", lineas: [cuando, ...(a.lugar ? [a.lugar] : [])] };
    case "sermon":
      return { titulo: a.titulo ?? "", lineas: [cuando, a.lider ? "En vivo" : "Grabado", ...(a.lugar ? [a.lugar] : []), ...(a.lider ? [`Lo escuchó ${a.lider}`] : [])] };
    case "proyecto":
      return { titulo: a.titulo ?? "", lineas: [`Terminado el ${cuando}`, `Lo revisó ${a.lider}`] };
    default:
      return { titulo: a.persona ?? "", lineas: [cuando, ...(a.resultado ? [a.resultado] : [])] };
  }
}

function Registrada({ a, alBorrar, alCorregir }: { a: ActividadVista; alBorrar: (id: number) => void; /** Solo en la que volvió y se puede mandar otra vez. */ alCorregir?: () => void }) {
  const { titulo, lineas } = datosDe(a);
  return (
    <li className="pl-registrada" data-testid="actividad" data-tipo={a.tipo} data-estado={a.estado}>
      <div className="pl-registrada-arriba"><strong>{titulo}</strong> <Estado a={a} /></div>
      <p><small>{lineas.map((l, i) => <span key={l + i}>{i > 0 && " · "}<span>{l}</span></span>)}</small></p>
      {a.enlace && <p><Enlace url={a.enlace}>{a.tipo === "proyecto" ? "Ver el plan" : "Ver la grabación"}</Enlace></p>}
      {a.tipo === "sermon" && a.nota != null && a.evaluacion && (
        <div data-testid="sermon-nota">
          <p><strong>{`${a.nota} de 100`}</strong> · <span>{a.nota >= APRUEBA_SERMON ? "Aprobado" : `Se aprueba con ${APRUEBA_SERMON}`}</span> · <span>{`Evaluó ${a.evaluacion.evaluador}`}</span></p>
          <Puntos criterios={RUBRICA_SERMON} de={a.evaluacion.rubrica} etiqueta="Los puntos de cada criterio" />
        </div>
      )}
      {a.tipo === "proyecto" && <DefensaProyecto a={a} />}
      {a.tipo === "consolidacion" && !!a.pasos?.length && (
        <ul className="sa-datos" aria-label="Pasos que acompañó">
          {a.pasos.map((p) => <li key={p} className="sa-chip" data-tono="niv">{TEXTO_PASO.get(p) ?? p}</li>)}
        </ul>
      )}
      <p className="pl-registrada-d">{a.detalle}</p>
      {a.motivo && a.estado !== "pendiente" && <p className="pl-motivo" data-mal={a.estado === "rechazada" || undefined}><b>{a.estado === "rechazada" ? "Lo que hay que mejorar:" : "Te escribieron:"}</b> <span>{a.motivo}</span></p>}
      {a.estado !== "confirmada" && (
        <div className="pl-registrada-pie">
          {alCorregir && <button type="button" className="sa-boton" onClick={alCorregir} data-testid={`act-corregir-${a.tipo}`}><PencilLine aria-hidden /> <span>Corregirla y enviarla otra vez</span></button>}
          <button type="button" className="pl-borrar" onClick={() => alBorrar(a.id)} data-testid="actividad-borrar"><Trash2 aria-hidden /> <span>Borrar</span></button>
        </div>
      )}
    </li>
  );
}

// ---------------------------------------------------------------- cada actividad

/** El encabezado de una actividad: su ícono con el estado, su nombre y cómo va. */
function CabezaActividad({ id, titulo, hecho, espera, cerrada }: { id: string; titulo: string; hecho: boolean; espera: boolean; cerrada: boolean }) {
  const Icono = ICONO_PLAN[id] ?? Users;
  return (
    <div className="pl-act-cabeza" data-hecho={hecho || undefined}>
      <i aria-hidden>{hecho ? <Check strokeWidth={3} /> : <Icono />}</i>
      <h3>{titulo}</h3>
      {hecho ? (
        <span className="sa-chip" data-tono="bien"><CheckCircle2 aria-hidden /> <span>Cumplido</span></span>
      ) : espera ? (
        <span className="sa-chip" data-tono="oro"><Clock aria-hidden /> <span>En revisión</span></span>
      ) : cerrada ? (
        <Lock className="h-4 w-4 shrink-0 text-ac-tenue" aria-label="Cerrada" />
      ) : null}
    </div>
  );
}

const Como = ({ children }: { children: ReactNode }) => (
  <details className="pl-como">
    <summary><span>Cómo se hace</span> <ChevronDown aria-hidden /></summary>
    {children}
  </details>
);

/** Lo que pide cada una, cómo va y cómo se hace. `otra`: si todavía se puede registrar una más. */
function queEs(tipo: TipoActividad, v: ActividadesNivel): { titulo: string; explica: string; avance: ReactNode; como: ReactNode; hecho: boolean; otra: boolean; boton: string } {
  const e = <T extends string>(texto: T) => <p className="pl-va" data-testid={`${tipo}-estado`}>{texto}</p>;
  switch (tipo) {
    case "evangelismo": {
      const pide = v.pide.evangelismo ?? 0;
      return {
        titulo: "Conversaciones de evangelismo",
        explica: `Comparte el evangelio en ${pide} conversaciones y cuéntanos cómo fue cada una.`,
        avance: <Tramos hechos={Math.min(v.evangelismo.confirmadas, pide)} de={pide} etiqueta={detalleEvangelismo(v)}>{detalleEvangelismo(v)}</Tramos>,
        como: <p>Usa lo que aprendiste en Evangelismo personal. De cada conversación registras con quién fue, sin su nombre completo, qué día y de qué hablaron. Puedes registrar más de las que se piden.</p>,
        hecho: v.evangelismo.hecho, otra: true, boton: "Registrar una conversación",
      };
    }
    case "servicio":
      return {
        titulo: "Servicio en un ministerio",
        explica: "Sirve al menos un mes en un ministerio de tu iglesia.",
        avance: e(detalleServicio(v)),
        como: <p>{`Registra dónde sirves, con qué líder y desde cuándo. Cuenta cuando la Administración lo confirma y se cumplen los ${v.pide.servicioDias} días; no hay que registrarlo otra vez.`}</p>,
        hecho: v.servicio.hecho, otra: !v.servicio.hecho, boton: "Registrar mi servicio",
      };
    case "practica": {
      const pide = v.pide.practicaHoras ?? 0;
      return {
        titulo: "Práctica ministerial",
        explica: `${pide} horas sirviendo en tu iglesia con un líder que te supervise.`,
        avance: <div data-testid="practica-estado"><BarraAvance valor={Math.min(v.practica.horas, pide)} de={pide} etiqueta={detallePractica(v)} /></div>,
        como: <p>Vale enseñar una clase, dirigir un grupo, visitar enfermos, evangelizar o acompañar a otros. Registra cada día, o cada período, con sus horas: cuentan las que la Administración confirma con ese líder.</p>,
        hecho: v.practica.hecho, otra: !v.practica.hecho, boton: "Registrar horas de práctica",
      };
    }
    case "ensenanza":
      return {
        titulo: "Enseñanza grabada",
        explica: `Una enseñanza de ${MINUTOS_ENSENANZA.min} a ${MINUTOS_ENSENANZA.max} minutos, preparada con los pasos de Homilética I.`,
        avance: e(detalleEnsenanza(v)),
        como: (
          <>
            <p>Grábala, comparte el enlace y la Administración la aprueba o te dice qué mejorar. Esto es lo que se mira:</p>
            <ul className="pl-pautas">{PAUTAS_ENSENANZA.map((x) => <li key={x}>{x}</li>)}</ul>
          </>
        ),
        hecho: v.ensenanza.hecho, otra: !v.ensenanza.hecho && !v.ensenanza.pendientes, boton: "Enviar mi enseñanza",
      };
    case "consolidacion":
      return {
        titulo: "Consolidar a un nuevo creyente",
        explica: `Acompáñalo en al menos ${PASOS_MINIMOS} de los ${PASOS_CONSOLIDACION.length} pasos del plan de consolidación, junto con tu iglesia.`,
        avance: e(detalleConsolidacion(v)),
        como: (
          <>
            <p>Son los pasos que aprendiste en Evangelismo y consolidación. La Administración lo confirma con quien lo coordinó en tu iglesia.</p>
            <ul className="pl-pautas">{PASOS_CONSOLIDACION.map((x) => <li key={x.id}>{x.texto}</li>)}</ul>
          </>
        ),
        hecho: v.consolidacion.hecho, otra: !v.consolidacion.hecho && !v.consolidacion.pendientes, boton: "Registrar la consolidación",
      };
    case "sermon":
      return {
        titulo: "Sermón evaluado con rúbrica",
        explica: `Un sermón de ${MINUTOS_SERMON.min} a ${MINUTOS_SERMON.max} minutos sobre un pasaje, grabado o en vivo. Se aprueba con ${APRUEBA_SERMON}.`,
        avance: e(detalleSermon(v)),
        como: (
          <>
            <p>Prepáralo con lo de Homilética II. Preséntalo grabado, con su enlace, o en vivo ante un maestro de la academia, que lo evalúa con estos 100 puntos. Si no llega, recibes tu nota y lo que debes mejorar, y lo preparas otra vez.</p>
            <Puntos criterios={RUBRICA_SERMON} etiqueta="La rúbrica del sermón" />
          </>
        ),
        hecho: v.sermon.hecho, otra: !v.sermon.hecho && !v.sermon.pendientes, boton: "Enviar mi sermón",
      };
    case "proyecto":
      return {
        titulo: "Proyecto final con defensa en vivo",
        explica: `Tu plan de ministerio, escrito con tu pastor o tu mentor, y su defensa ante ${PROFESORES_DEFENSA} profesores. Se aprueba con ${APRUEBA_PROYECTO}.`,
        avance: e(detalleProyecto(v)),
        como: (
          <>
            <p>{`El plan lleva las ${PARTES_PLAN.length} partes que aprendiste en Seminario de liderazgo ministerial. Entrégalo con su enlace; la Administración programa la defensa, en persona o en línea. Cada profesor lo evalúa con estos 100 puntos y tu nota es el promedio de los dos.`}</p>
            <ul className="sa-datos" aria-label="Las partes del plan">{PARTES_PLAN.map((x) => <li key={x} className="sa-chip">{x}</li>)}</ul>
            <Puntos criterios={RUBRICA_PROYECTO} etiqueta="La rúbrica del proyecto" />
          </>
        ),
        hecho: v.proyecto.hecho, otra: !v.proyecto.hecho && !v.proyecto.pendientes, boton: "Entregar mi proyecto",
      };
  }
}

const CON_AVANCE = new Set<TipoActividad>(["evangelismo", "servicio", "practica"]);

function Actividad({ tipo, v, alAbrir, alBorrar }: { tipo: TipoActividad; v: ActividadesNivel; alAbrir: (corregir?: ActividadVista) => void; alBorrar: (id: number) => void }) {
  const q = queEs(tipo, v);
  const lista = v.lista.filter((a) => a.tipo === tipo);
  const puede = v.puedeRegistrar && q.otra;
  // la que volvió, si no mandó otra después: se corrige con lo que ya tenía
  const paraCorregir = puede ? actividadDevuelta(tipo, lista)?.id : undefined;
  return (
    <section className="sa-tarjeta pl-act" id={`actividad-${tipo}`} data-testid={`seccion-${tipo}`}>
      <CabezaActividad id={tipo} titulo={q.titulo} hecho={q.hecho} espera={actividadEnEspera(tipo, v)} cerrada={!v.puedeRegistrar} />
      <p>{q.explica}</p>
      {/* (lo que se manda una sola vez ya dice cómo va en su renglón) */}
      {(!lista.length || CON_AVANCE.has(tipo)) && q.avance}
      {lista.length > 0 && (
        <ul className="pl-registradas">
          {lista.map((a) => <Registrada key={a.id} a={a} alBorrar={alBorrar} alCorregir={a.id === paraCorregir ? () => alAbrir(a) : undefined} />)}
        </ul>
      )}
      {!q.hecho && <Como>{q.como}</Como>}
      {puede && !paraCorregir && (
        <button type="button" className="sa-boton" data-tono={q.hecho || lista.length ? "suave" : undefined} onClick={() => alAbrir()} data-testid={`act-abrir-${tipo}`}>
          <Plus aria-hidden /> <span>{q.boton}</span>
        </button>
      )}
    </section>
  );
}

/** Nivel 5: acompañar como mentor a personas en su Nivel 1. No se registra: lo cuenta la academia con los mentores. */
function Acompanar({ v }: { v: ActividadesNivel }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [ocupado, setOcupado] = useState(false);
  const pide = v.pide.acompanar ?? 0;
  const x = v.acompanar;
  const pedir = async () => {
    setOcupado(true);
    try {
      await pedirAcompanados(v.nivel);
      toast({ title: "Pedido enviado", description: "La Administración te elegirá como mentor de personas que empiezan el Nivel 1; te llegará un aviso." });
      void qc.invalidateQueries({ queryKey: ["academia"] });
    } catch (e: any) {
      toast({ title: "No se pudo enviar", description: e.message, variant: "destructive" });
    } finally {
      setOcupado(false);
    }
  };
  return (
    <section className="sa-tarjeta pl-act" id="actividad-acompanar" data-testid="seccion-acompanar">
      <CabezaActividad id="acompanar" titulo={`Acompañar a ${pide} personas en su Nivel 1`} hecho={x.hecho} espera={!x.hecho && (x.enCurso > 0 || !!x.pedido)} cerrada={!v.puedeRegistrar} />
      <p>Ora por ellas, anímalas y ayúdalas a terminar su Nivel 1. No hay que registrar nada: la academia lo cuenta sola.</p>
      <div data-testid="acompanar-estado"><Tramos hechos={Math.min(x.terminaron, pide)} de={pide} etiqueta={detalleAcompanar(v)}>{detalleAcompanar(v)}</Tramos></div>
      {!x.hecho && x.pedido && (
        <p data-testid="acompanar-pedido">
          <span>{`Se lo pediste a la Administración el ${new Date(x.pedido).toLocaleDateString("es", { day: "numeric", month: "long" })}.`}</span>{" "}
          <span>Te llegará un aviso cuando te elija como mentor de alguien.</span>
        </p>
      )}
      <div className="pl-act-botones">
        {(x.terminaron > 0 || x.enCurso > 0) && <Link href="/academia/acompanados" className="sa-boton"><Users aria-hidden /> <span>Ver a quienes acompañas</span></Link>}
        {v.puedeRegistrar && !x.hecho && !x.pedido && (
          <button type="button" className="sa-boton" data-tono={x.enCurso ? "suave" : undefined} disabled={ocupado} onClick={() => void pedir()} data-testid="acompanar-pedir"><Users aria-hidden /> <span>Pedir a quién acompañar</span></button>
        )}
      </div>
    </section>
  );
}

const INTRO: Record<number, string> = {
  2: "Comparte tu fe y sirve en tu iglesia.",
  3: "Sirve en tu iglesia, enseña y acompaña a un nuevo creyente.",
  4: "Sirve en tu iglesia y predica un sermón.",
  5: "Presenta tu plan de ministerio y acompaña a otros en sus primeros pasos.",
};

/** Todas las del nivel (nada, en los que no tienen). */
export function ActividadesDelNivel({ n }: { n: number }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const q = useActividades(n);
  const { pedir, ventana } = useConfirmar();
  const [abierta, setAbierta] = useState<{ tipo: TipoActividad; inicio: CamposActividad } | null>(null);
  // lo que se estaba escribiendo en cada una, por si la ventana se cierra sin querer
  const borradores = useRef<Partial<Record<string, CamposActividad>>>({});
  const claveDe = useRef("");
  const v = q.data;
  const guardar = (nuevo: ActividadesNivel) => {
    delete borradores.current[claveDe.current];
    qc.setQueryData(["academia", "actividades", n], nuevo);
    void qc.invalidateQueries({ queryKey: ["academia", "nivel"] });
  };
  const abrir = (tipo: TipoActividad, corregir?: ActividadVista) => {
    const clave = `${tipo}:${corregir?.id ?? "nueva"}`;
    claveDe.current = clave;
    setAbierta({ tipo, inicio: borradores.current[clave] ?? camposDe(corregir) });
  };
  const borrar = (id: number) =>
    pedir({
      titulo: "¿Borrar esta actividad?",
      detalle: "Se quita de tu nivel. Si la necesitas, tendrás que registrarla otra vez.",
      boton: "Borrar",
      accion: () => {
        borrarActividad(id).then(guardar, (e: any) => toast({ title: "No se pudo borrar", description: e.message, variant: "destructive" }));
      },
    });
  return (
    <section className="mt-parte" id="actividades" data-testid="nivel-actividades">
      <CabezaParte icono={Footprints} titulo="Lo que aprendes se vive" detalle={INTRO[n]} />
      {q.isLoading ? (
        <div className="sa-tarjeta h-40 animate-pulse" aria-hidden />
      ) : !v ? (
        <p className="sa-vacio">{q.error?.message ?? "No se pudieron cargar tus actividades."}</p>
      ) : (
        <>
          {!v.puedeRegistrar && v.motivo && <p className="sa-cerrado !mt-0" data-testid="actividades-cerradas"><span className="flex items-center gap-2"><Lock className="h-4 w-4 shrink-0" aria-hidden /> <span>{v.motivo}</span></span></p>}
          {tiposDe(v.pide).map((tipo) => <Actividad key={tipo} tipo={tipo} v={v} alAbrir={(corregir) => abrir(tipo, corregir)} alBorrar={borrar} />)}
          {(v.pide.acompanar ?? 0) > 0 && <Acompanar v={v} />}
        </>
      )}
      {abierta && (
        <VentanaActividad
          key={claveDe.current}
          n={n}
          tipo={abierta.tipo}
          inicio={abierta.inicio}
          alEscribir={(c) => { borradores.current[claveDe.current] = c; }}
          alCerrar={() => setAbierta(null)}
          alGuardar={guardar}
        />
      )}
      {ventana}
    </section>
  );
}
