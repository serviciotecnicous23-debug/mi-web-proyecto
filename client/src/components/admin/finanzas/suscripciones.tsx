// Lo que se paga cada mes o cada año (Claude, GitHub, Render, el alquiler…): cuánto se va, cuándo toca y cuánto se lleva pagado.
import type { ReactNode } from "react";
import { ChevronDown, CirclePause, PencilLine, ReceiptText, Repeat, RotateCw, Trash2 } from "lucide-react";
import { useConfirmar } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { enMoneda, nombreForma, nombreTipo, totalesPorMoneda } from "@shared/finanzas";
import { CADA, alMes, proximoPago, type Suscripcion } from "@shared/suscripciones";
import { enFecha } from "../informe/elegir-fechas";
import { useSuscripciones } from "./api-finanzas";
import { diaCorto, diaQueViene } from "./ventana-movimiento";

type Mandos = { alCorregir: (s: Suscripcion) => void; alOtraVez: (s: Suscripcion) => void; alVerPagos: (s: Suscripcion) => void };

function Una({ s, hoy, abierta, alAbrir, alCorregir, alOtraVez, alVerPagos }: Mandos & { s: Suscripcion; hoy: string; abierta: boolean; alAbrir: () => void }) {
  const { guardar, borrar } = useSuscripciones();
  const { pedir: preguntar, ventana } = useConfirmar();
  const { toast } = useToast();
  const proximo = proximoPago(s, hoy);
  const cuanto = enMoneda(s.monto, s.moneda);
  const falla = (err: Error) => toast({ title: "No se pudo", description: err.message, variant: "destructive" });
  const entero = (dia: string) => enFecha(dia, { day: "numeric", month: "long", year: "numeric" });
  const aMano = s.pagos - s.solos;
  const dejar = () => preguntar({
    titulo: `¿Ya no pagas «${s.nombre}»?`, detalle: `${s.pagos === 1 ? "El pago anotado se queda" : `Los ${s.pagos} pagos anotados se quedan`}. Desde hoy no se anota ninguno más.`, boton: "Ya no la pago", tono: "normal",
    accion: () => {
      const { id, pagos: _n, pagado: _p, solos: _s, ...datos } = s;
      guardar.mutate({ id, datos: { ...datos, hasta: hoy } }, { onSuccess: () => toast({ title: "Listo", description: `«${s.nombre}» ya no se suma.` }), onError: falla });
    },
  });
  return (
    <li className="pa-fila" data-abierta={abierta || undefined} data-apagada={!proximo || undefined} data-testid={`suscripcion-${s.id}`} id={`suscripcion-${s.id}`}>
      <div className="ps-cabeza">
        <button type="button" className="pa-toque" aria-expanded={abierta} aria-label={`${abierta ? "Cerrar" : "Abrir"}: ${s.nombre}, ${cuanto} ${CADA[s.cada].toLowerCase()}`} onClick={alAbrir} />
        <div className="ps-renglon">
          <span className="fz-icono" data-s="pausa" aria-hidden="true"><Repeat /></span>
          <span className="pa-quien">
            <span className="pa-nombre" translate="no">{s.nombre}</span>
            <span className="pa-pie">{!proximo ? `Se pagó hasta el ${diaCorto(s.hasta!, hoy)}` : s.desde > hoy ? `${CADA[s.cada]} · empieza el ${diaQueViene(proximo, hoy)}` : `${CADA[s.cada]} · toca el ${diaQueViene(proximo, hoy)}`}</span>
          </span>
          <span className="fz-monto">{cuanto}</span>
          <ChevronDown className="ps-flecha" aria-hidden="true" />
        </div>
      </div>
      {abierta && (
        <div className="ps-abre space-y-3">
          <dl className="ps-datos fz-datos">
            <div><dt>Desde</dt><dd>{entero(s.desde)}</dd></div>
            {s.hasta && <div><dt>Hasta</dt><dd>{entero(s.hasta)}</dd></div>}
            <div><dt>Van</dt><dd>{s.pagos === 0 ? "Todavía ningún pago" : `${s.pagos === 1 ? "1 pago" : `${s.pagos} pagos`}, ${enMoneda(s.pagado, s.moneda)}`}</dd></div>
            <div><dt>Clase</dt><dd>{nombreTipo("gasto", s.tipo)} · {nombreForma(s.forma)}</dd></div>
            {s.region && <div><dt>Región</dt><dd>{s.region}</dd></div>}
            {s.notas && <div><dt>Notas</dt><dd className="whitespace-pre-line wrap-anywhere">{s.notas}</dd></div>}
          </dl>
          <div className="ps-acciones">
            <button type="button" className="ps-accion" onClick={() => alCorregir(s)} data-testid="sus-corregir"><PencilLine aria-hidden="true" />Corregir</button>
            {s.pagos > 0 && <button type="button" className="ps-accion" onClick={() => alVerPagos(s)} data-testid="sus-pagos"><ReceiptText aria-hidden="true" />Ver pagos</button>}
            {!proximo ? <button type="button" className="ps-accion" onClick={() => alOtraVez(s)} data-testid="sus-otra-vez"><RotateCw aria-hidden="true" />Otra vez</button>
              : s.desde <= hoy && <button type="button" className="ps-accion" disabled={guardar.isPending} onClick={dejar} data-testid="sus-dejar"><CirclePause aria-hidden="true" />Ya no la pago</button>}
            <button type="button" className="ps-accion" data-tono="borrar" data-testid="sus-borrar" onClick={() => preguntar({
              titulo: `¿Borrar «${s.nombre}»?`, boton: "Borrar",
              detalle: `${s.solos === 0 ? "" : s.solos === 1 ? "Se borra también el pago que se anotó solo. " : `Se borran también los ${s.solos} pagos que se anotaron solos. `}${aMano === 0 ? "" : aMano === 1 ? "El que escribiste a mano se queda. " : `Los ${aMano} que escribiste a mano se quedan. `}${proximo && s.pagos > 0 ? "Si solo dejaste de pagarla, usa «Ya no la pago»." : ""}`.trim() || "No se puede recuperar.",
              accion: () => borrar.mutate(s.id, { onSuccess: () => toast({ title: "Borrada" }), onError: falla }),
            })}><Trash2 aria-hidden="true" />Borrar</button>
          </div>
        </div>
      )}
      {ventana}
    </li>
  );
}

export function Suscripciones({ lista, hoy, abierta, alAbrir, alNueva, aviso, ...mandos }: Mandos & { /** Lo que hay que revisar de la que se acaba de guardar. */ aviso: ReactNode; lista: Suscripcion[]; hoy: string; abierta: number | null; alAbrir: (id: number | null) => void; alNueva: () => void }) {
  // primero la que toca antes; las que ya no se pagan, al final
  const enOrden = lista.map((s) => ({ s, proximo: proximoPago(s, hoy) })).sort((a, b) => (a.proximo ?? "9").localeCompare(b.proximo ?? "9") || a.s.nombre.localeCompare(b.s.nombre, "es"));
  const activas = enOrden.filter((y) => y.proximo).map((y) => y.s);
  const alMesSon = totalesPorMoneda(activas.map((s) => ({ monto: alMes(s), moneda: s.moneda }))).map((t) => enMoneda(t.total, t.moneda)).join(" y ");
  return (
    <section className="space-y-3" id="suscripciones" aria-label="Suscripciones" data-testid="suscripciones">
      <div>
        <h2 className="ig-h2">Suscripciones</h2>
        {activas.length > 0 && <p className="text-sm text-muted-foreground" data-testid="suscripciones-al-mes">{activas.length === 1 ? "1 activa" : `${activas.length} activas`}: <b className="text-foreground">{alMesSon} al mes</b>.{activas.some((s) => s.cada !== "mes") ? " Lo que no se paga cada mes va repartido." : ""}</p>}
      </div>
      {aviso}
      {lista.length === 0 ? (
        <div className="ps-tarjeta fz-aviso" data-testid="sin-suscripciones">
          <span className="fz-icono" data-s="pausa" aria-hidden="true"><Repeat /></span>
          <p><b>Lo que pagas cada mes, anótalo una sola vez</b>Claude, GitHub, Render, el alquiler… Dices desde cuándo, y cada pago se suma solo.</p>
          <div><button type="button" className="ps-suave" onClick={alNueva}>Anotar una suscripción</button></div>
        </div>
      ) : (
        <ul className="pa-lista">{enOrden.map(({ s }) => <Una key={s.id} s={s} hoy={hoy} abierta={abierta === s.id} alAbrir={() => alAbrir(abierta === s.id ? null : s.id)} {...mandos} />)}</ul>
      )}
    </section>
  );
}
