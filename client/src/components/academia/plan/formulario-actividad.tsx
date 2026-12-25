// Registrar una actividad del nivel (25-dic-2026: en su ventana, con el botón siempre a la vista). Lo escrito no se pierde
// al cerrarla por error, y la que volvió para corregir se abre con lo que ya tenía. Lo revisa todo el servidor
// (`validarActividad`, shared/academia-actividades.ts).
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Send } from "lucide-react";
import {
  LIMITES_ACTIVIDAD, MINUTOS_SERMON, PARTES_PLAN, PASOS_CONSOLIDACION, PASOS_MINIMOS, RESULTADOS_EVANGELISMO,
  type ActividadVista, type ActividadesNivel, type PasoConsolidacion, type TipoActividad,
} from "@shared/academia-actividades";
import { registrarActividad } from "@/components/academia/api";
import { Ventana, type DeVentana } from "@/components/academia/salon/ventana";
import { useToast } from "@/hooks/use-toast";
import "./plan.css";

const hoyLocal = () => new Date().toLocaleDateString("en-CA");

/** El título de la ventana, lo que dice el campo del detalle, el botón y el aviso de cada una. */
const FORMULARIO: Record<TipoActividad, { titulo: string; detalle: string; boton: string; listo: string }> = {
  evangelismo: { titulo: "Una conversación de evangelismo", detalle: "De qué hablaron y cómo fue", boton: "Registrar la conversación", listo: "Conversación registrada" },
  servicio: { titulo: "Mi servicio en un ministerio", detalle: "Qué haces en ese ministerio", boton: "Registrar mi servicio", listo: "Servicio registrado" },
  practica: { titulo: "Mis horas de práctica", detalle: "Qué hiciste en la práctica", boton: "Registrar la práctica", listo: "Práctica registrada" },
  ensenanza: { titulo: "Mi enseñanza grabada", detalle: "La idea central y el propósito de tu enseñanza", boton: "Enviar mi enseñanza", listo: "Enseñanza enviada" },
  consolidacion: { titulo: "Consolidar a un nuevo creyente", detalle: "Cómo fue el acompañamiento", boton: "Registrar la consolidación", listo: "Consolidación registrada" },
  sermon: { titulo: "Mi sermón", detalle: "La idea central y el propósito de tu sermón", boton: "Enviar mi sermón", listo: "Sermón enviado" },
  proyecto: { titulo: "Mi proyecto final", detalle: "El ministerio del plan y su meta principal", boton: "Entregar mi proyecto", listo: "Proyecto entregado" },
};

export type CamposActividad = {
  fecha: string; hasta: string; persona: string; resultado: string; lugar: string; lider: string; horas: string; titulo: string; enlace: string;
  pasos: PasoConsolidacion[]; modo: "grabado" | "vivo"; partes: boolean; detalle: string;
};

/** En blanco o, para corregirla, con lo que tenía la que volvió. */
export const camposDe = (a?: ActividadVista): CamposActividad => ({
  fecha: a?.fecha ?? hoyLocal(),
  hasta: a?.hasta ?? "",
  persona: a?.persona ?? "",
  resultado: a?.resultado ?? "",
  lugar: a?.lugar ?? "",
  lider: a?.lider ?? "",
  horas: a?.horas != null ? String(a.horas).replace(".", ",") : "",
  titulo: a?.titulo ?? "",
  enlace: a?.enlace ?? "",
  pasos: a?.pasos ?? [],
  modo: a?.tipo === "sermon" && a.lider ? "vivo" : "grabado",
  partes: false,
  detalle: a?.detalle ?? "",
});

/** Lo que se manda, según la actividad. */
function datosDe(tipo: TipoActividad, c: CamposActividad): Record<string, unknown> {
  const { fecha, hasta, persona, resultado, lugar, lider, horas, titulo, enlace, pasos, modo, partes, detalle } = c;
  switch (tipo) {
    case "servicio":
      return { tipo, fecha, hasta, lugar, lider, detalle };
    case "practica":
      return { tipo, fecha, hasta, lugar, lider, horas, detalle };
    case "ensenanza":
      return { tipo, fecha, titulo, enlace, lugar, detalle };
    case "consolidacion":
      return { tipo, fecha, hasta, persona, lider, pasos, detalle };
    case "sermon":
      return modo === "vivo" ? { tipo, modo, fecha, titulo, lugar, lider, enlace, detalle } : { tipo, modo, fecha, titulo, lugar, enlace, detalle };
    case "proyecto":
      return { tipo, fecha, titulo, enlace, lider, partes, detalle };
    default:
      return { tipo, fecha, persona, resultado, detalle };
  }
}

const Campo = ({ etiqueta, aparte, children }: { etiqueta: string; /** «(si terminó)». */ aparte?: string; children: ReactNode }) => (
  <label>
    <span>{etiqueta}{aparte && <> <em>{aparte}</em></>}</span>
    {children}
  </label>
);

export function VentanaActividad({ n, tipo, inicio, alEscribir, alCerrar, alGuardar }: {
  n: number;
  tipo: TipoActividad;
  /** Con qué se abre: lo que ya había escrito, la que volvió para corregir o en blanco. */
  inicio: CamposActividad;
  alEscribir: (c: CamposActividad) => void;
  alCerrar: () => void;
  alGuardar: (v: ActividadesNivel) => void;
}) {
  const { toast } = useToast();
  const id = useId();
  const [c, setC] = useState(inicio);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const f = FORMULARIO[tipo];
  const hoy = hoyLocal();
  const pon = (cambio: Partial<CamposActividad>) => {
    const nuevo = { ...c, ...cambio };
    setC(nuevo);
    setError(null);
    alEscribir(nuevo);
  };
  const enviar = async (ev: FormEvent, v: DeVentana) => {
    ev.preventDefault();
    if (ocupado) return;
    setOcupado(true);
    setError(null);
    try {
      alGuardar(await registrarActividad(n, datosDe(tipo, c)));
      toast({ title: f.listo, description: "La Administración lo revisará y te llegará un aviso." });
      v.cerrar();
    } catch (e: any) {
      setError(e.message);
      setOcupado(false);
    }
  };

  const texto = (campo: "persona" | "lugar" | "lider" | "titulo", tope: number, ayuda: string) => (
    <input value={c[campo]} onChange={(e) => pon({ [campo]: e.target.value })} maxLength={tope} placeholder={ayuda} data-testid={`act-${campo}`} />
  );
  const enlace = () => (
    <input type="url" inputMode="url" value={c.enlace} onChange={(e) => pon({ enlace: e.target.value })} maxLength={LIMITES_ACTIVIDAD.enlace} placeholder="https://…" data-testid="act-enlace" />
  );
  const fecha = () => <input type="date" value={c.fecha} max={hoy} onChange={(e) => pon({ fecha: e.target.value })} data-testid="act-fecha" />;
  const hasta = () => <input type="date" value={c.hasta} max={hoy} min={c.fecha} onChange={(e) => pon({ hasta: e.target.value })} data-testid="act-hasta" />;
  const letras = c.detalle.trim().length;

  return (
    <Ventana
      titulo={f.titulo}
      sobre="La Administración lo revisa y te llega un aviso."
      testId={`form-${tipo}`}
      alCerrar={alCerrar}
      pie={() => (
        <>
          {error && <p className="pl-mal" role="alert">{error}</p>}
          <button type="submit" form={id} className="sa-boton" disabled={ocupado} data-testid={`act-registrar-${tipo}`}>
            <Send aria-hidden /> <span>{ocupado ? "Enviando…" : f.boton}</span>
          </button>
        </>
      )}
    >
      {(v) => (
        <form id={id} className="pl-forma" onSubmit={(ev) => void enviar(ev, v)}>
          {tipo === "servicio" && (
            <>
              <Campo etiqueta="Ministerio">{texto("lugar", LIMITES_ACTIVIDAD.lugar, "Niños, alabanza, ujieres…")}</Campo>
              <Campo etiqueta="Líder del ministerio">{texto("lider", LIMITES_ACTIVIDAD.lider, "Quién te acompaña en ese servicio")}</Campo>
              <div className="pl-forma-dos">
                <Campo etiqueta="Desde">{fecha()}</Campo>
                <Campo etiqueta="Hasta" aparte="(si terminó)">{hasta()}</Campo>
              </div>
            </>
          )}
          {tipo === "practica" && (
            <>
              <Campo etiqueta="Ministerio o lugar">{texto("lugar", LIMITES_ACTIVIDAD.lugar, "Grupo de jóvenes, visitas…")}</Campo>
              <Campo etiqueta="Quién te supervisó">{texto("lider", LIMITES_ACTIVIDAD.lider, "El líder del ministerio o tu pastor")}</Campo>
              <div className="pl-forma-dos">
                <Campo etiqueta="Fecha o desde">{fecha()}</Campo>
                <Campo etiqueta="Hasta" aparte="(si fue un período)">{hasta()}</Campo>
              </div>
              <Campo etiqueta="Horas">
                <input inputMode="decimal" value={c.horas} onChange={(e) => pon({ horas: e.target.value })} placeholder="2 o 1,5" data-testid="act-horas" />
              </Campo>
              <p>{`Hasta ${LIMITES_ACTIVIDAD.horasDia} horas en un día y ${LIMITES_ACTIVIDAD.horasPeriodo} en un período, de media hora en media hora.`}</p>
            </>
          )}
          {tipo === "evangelismo" && (
            <>
              <Campo etiqueta="Con quién">{texto("persona", LIMITES_ACTIVIDAD.persona, "Mi vecina M. R., un compañero…")}</Campo>
              <p>Escribe la relación o sus iniciales, nunca su nombre completo ni sus datos.</p>
              <Campo etiqueta="Cuándo">{fecha()}</Campo>
              <fieldset>
                <legend>Cómo terminó</legend>
                <div className="pl-elegir">
                  {RESULTADOS_EVANGELISMO.map((r) => (
                    <button key={r} type="button" onClick={() => pon({ resultado: c.resultado === r ? "" : r })} aria-pressed={c.resultado === r}>{r}</button>
                  ))}
                </div>
              </fieldset>
            </>
          )}
          {tipo === "ensenanza" && (
            <>
              <Campo etiqueta="El pasaje y el tema">{texto("titulo", LIMITES_ACTIVIDAD.titulo, "Juan 4:1-26 · El agua que da vida")}</Campo>
              <Campo etiqueta="El enlace de la grabación">{enlace()}</Campo>
              <p>
                Súbela donde se pueda ver con el enlace, sin hacerla pública: un video «no listado» de YouTube o un archivo de Google Drive compartido con
                «cualquier persona que tenga el enlace», por ejemplo.
              </p>
              <Campo etiqueta="Cuándo la grabaste">{fecha()}</Campo>
              <Campo etiqueta="Dónde la diste" aparte="(si fue ante un grupo)">{texto("lugar", LIMITES_ACTIVIDAD.lugar, "Grupo de jóvenes, célula…")}</Campo>
            </>
          )}
          {tipo === "sermon" && (
            <>
              <fieldset>
                <legend>Cómo lo presentas</legend>
                <div className="pl-elegir">
                  <button type="button" onClick={() => pon({ modo: "grabado" })} aria-pressed={c.modo === "grabado"} data-testid="act-modo-grabado">Grabado, con su enlace</button>
                  <button type="button" onClick={() => pon({ modo: "vivo" })} aria-pressed={c.modo === "vivo"} data-testid="act-modo-vivo">En vivo, ante un maestro de la academia</button>
                </div>
              </fieldset>
              <Campo etiqueta="El pasaje y el tema">{texto("titulo", LIMITES_ACTIVIDAD.titulo, "Romanos 5:1-11 · La paz con Dios")}</Campo>
              <Campo etiqueta="El enlace de la grabación" aparte={c.modo === "vivo" ? "(si lo grabaste)" : undefined}>{enlace()}</Campo>
              {c.modo === "grabado" && (
                <p>
                  {`El sermón completo, sin cortes, de ${MINUTOS_SERMON.min} a ${MINUTOS_SERMON.max} minutos: un video «no listado» de YouTube o un archivo de Google Drive compartido con «cualquier persona que tenga el enlace», por ejemplo.`}
                </p>
              )}
              <Campo etiqueta={c.modo === "vivo" ? "Cuándo lo predicaste" : "Cuándo lo grabaste"}>{fecha()}</Campo>
              <Campo etiqueta="Dónde lo predicaste" aparte={c.modo === "grabado" ? "(si fue ante una congregación)" : undefined}>{texto("lugar", LIMITES_ACTIVIDAD.lugar, "Mi iglesia, culto del domingo…")}</Campo>
              {c.modo === "vivo" && <Campo etiqueta="Qué maestro de la academia lo escuchó">{texto("lider", LIMITES_ACTIVIDAD.lider, "Su nombre")}</Campo>}
            </>
          )}
          {tipo === "proyecto" && (
            <>
              <Campo etiqueta="El nombre de tu plan de ministerio">{texto("titulo", LIMITES_ACTIVIDAD.titulo, "Plan de discipulado de jóvenes 2027")}</Campo>
              <Campo etiqueta="El enlace del plan escrito">{enlace()}</Campo>
              <p>
                Un documento de Google o un PDF compartido con «cualquier persona que tenga el enlace», por ejemplo, para que los profesores lo lean antes de la
                defensa.
              </p>
              <Campo etiqueta="Con quién lo revisaste">{texto("lider", LIMITES_ACTIVIDAD.lider, "Tu pastor o tu mentor")}</Campo>
              <Campo etiqueta="Cuándo lo terminaste">{fecha()}</Campo>
              <label className="pl-marca">
                <input type="checkbox" checked={c.partes} onChange={(e) => pon({ partes: e.target.checked })} data-testid="act-partes" />
                <span><span>{`Mi plan tiene sus ${PARTES_PLAN.length} partes:`}</span> {PARTES_PLAN.map((x, i) => <span key={x}>{i > 0 && " · "}<span>{x}</span></span>)}</span>
              </label>
            </>
          )}
          {tipo === "consolidacion" && (
            <>
              <Campo etiqueta="A quién acompañaste">{texto("persona", LIMITES_ACTIVIDAD.persona, "Mi vecino J. P., un joven…")}</Campo>
              <p>Escribe la relación o sus iniciales, nunca su nombre completo ni sus datos.</p>
              <Campo etiqueta="Quién lo coordinó en tu iglesia">{texto("lider", LIMITES_ACTIVIDAD.lider, "Tu pastor o el líder de consolidación")}</Campo>
              <div className="pl-forma-dos">
                <Campo etiqueta="Desde">{fecha()}</Campo>
                <Campo etiqueta="Hasta" aparte="(si terminó)">{hasta()}</Campo>
              </div>
              <fieldset>
                <legend>Los pasos que acompañaste <em>{`(al menos ${PASOS_MINIMOS})`}</em></legend>
                <div className="grid gap-2">
                  {PASOS_CONSOLIDACION.map((p) => (
                    <label key={p.id} className="pl-marca">
                      <input
                        type="checkbox"
                        checked={c.pasos.includes(p.id)}
                        onChange={(e) => pon({ pasos: e.target.checked ? [...c.pasos, p.id] : c.pasos.filter((x) => x !== p.id) })}
                        data-testid={`act-paso-${p.id}`}
                      />
                      <span>{p.texto}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}
          <Campo etiqueta={f.detalle}>
            <textarea value={c.detalle} onChange={(e) => pon({ detalle: e.target.value })} maxLength={LIMITES_ACTIVIDAD.detalleMax} rows={4} data-testid="act-detalle" />
          </Campo>
          <p data-bien={letras >= LIMITES_ACTIVIDAD.detalleMin || undefined}>
            {letras >= LIMITES_ACTIVIDAD.detalleMin ? "Así está bien." : letras ? `Te faltan ${LIMITES_ACTIVIDAD.detalleMin - letras} letras.` : `Escribe al menos ${LIMITES_ACTIVIDAD.detalleMin} letras.`}
          </p>
        </form>
      )}
    </Ventana>
  );
}
