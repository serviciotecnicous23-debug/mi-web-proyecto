// La ventana para anotar o corregir una ofrenda, un gasto o un pago que se repite (una suscripción).
import { useState } from "react";
import { CalendarClock, HandCoins, Loader2, ReceiptText, Repeat } from "lucide-react";
import { useConfirmar } from "@/components/confirmar";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { masDias } from "@shared/admin-resumen";
import { FORMAS, MONEDAS, TIPOS_GASTO, TIPOS_OFRENDA, enMoneda, leerMonto, type Clase, type Movimiento } from "@shared/finanzas";
import { CADA, proximoPago, yaTocaron, type Cada, type Sobra, type Suscripcion } from "@shared/suscripciones";
import { diaDeLaSede } from "@shared/visitas";
import { Campo, Elegir, Linea, Parrafo, VentanaLado } from "../campos";
import { enFecha } from "../informe/elegir-fechas";
import { useMovimientos, useSuscripciones } from "./api-finanzas";

const Opciones = ({ de }: { de: Record<string, string> }) => <>{Object.entries(de).map(([id, texto]) => <option key={id} value={id}>{texto}</option>)}</>;

/** «9 de noviembre», con el año si no es este. */
export const diaCorto = (dia: string, hoy = diaDeLaSede()) => enFecha(dia, { day: "numeric", month: "long", ...(dia.slice(0, 4) === hoy.slice(0, 4) ? {} : { year: "numeric" }) });

/** Un día que está por venir: el año solo si falta más de uno. */
export const diaQueViene = (dia: string, hoy = diaDeLaSede()) => enFecha(dia, { day: "numeric", month: "long", ...(dia > masDias(hoy, 360) ? { year: "numeric" } : {}) });

/** Qué se abre: una nueva, una para corregir, o una suscripción que empieza con los datos de otra. */
export type Abrir = { clase: Clase; movimiento?: Movimiento; suscripcion?: Suscripcion; como?: Suscripcion; repite?: boolean };
/** Lo que quedó guardado, y cómo se dice. */
export type Guardado = { titulo: string; texto?: string; id: number } & ({ que: "movimiento"; clase: Clase; dia: string } | { que: "suscripcion"; sobran: Sobra[] });

/** Cuántos pagos salen con lo que se lleva escrito. */
function Cuentas({ desde, cada, hasta, monto, moneda, sumar }: { desde: string; cada: Cada; hasta: string | null; monto: number | null; moneda: string; sumar: boolean }) {
  const hoy = diaDeLaSede();
  const dias = yaTocaron({ desde, cada, hasta }, hoy);
  const proximo = proximoPago({ desde, cada, hasta }, hoy);
  const van = dias.length === 0 ? "" : `${proximo ? "Hasta hoy va" : "En total fue"}${dias.length === 1 ? ` 1 pago, el ${diaCorto(dias[0])}` : `${proximo ? "n" : "ron"} ${dias.length} pagos, del ${diaCorto(dias[0])} al ${diaCorto(dias.at(-1)!)}`}${sumar && monto != null && dias.length > 1 ? `: suman ${enMoneda(Math.round(monto * dias.length * 100) / 100, moneda)}` : ""}. `;
  return (
    <p className="fz-cuentas" role="status" data-testid="mov-cuentas">
      <CalendarClock aria-hidden="true" />
      <span>{van}{proximo && `${dias.length === 0 ? "El primer pago será" : "El próximo será"} el ${diaQueViene(proximo)}.`}</span>
    </p>
  );
}

export function VentanaMovimiento({ abrir, nombres, regiones, alCerrar, alGuardar }: {
  abrir: Abrir;
  /** Los que ya se anotaron, para no escribirlos otra vez. */
  nombres: string[];
  regiones: string[];
  alCerrar: () => void;
  alGuardar: (g: Guardado) => void;
}) {
  const { clase, movimiento: m, suscripcion: s, como } = abrir;
  const esGasto = clase === "gasto";
  const hoy = diaDeLaSede();
  const { guardar } = useMovimientos();
  const { guardar: suscribir } = useSuscripciones();
  const { pedir: preguntar, ventana } = useConfirmar();
  const [repite, setRepite] = useState(!!(s || como || abrir.repite));
  const [sigue, setSigue] = useState(!s?.hasta);
  const [mirar, setMirar] = useState(false);
  const [elegidos, setElegidos] = useState("");
  const [x, setX] = useState(() => {
    const de = s ?? como ?? m;
    return {
      monto: de ? String(de.monto) : "", moneda: de?.moneda ?? "USD", nombre: de?.nombre ?? "", tipo: de?.tipo ?? (abrir.repite ? "radio" : esGasto ? "local" : "diezmo"), forma: de?.forma ?? (abrir.repite ? "tarjeta" : "efectivo"),
      dia: m?.dia ?? hoy, region: de?.region ?? "", notas: de?.notas ?? "", cada: (s ?? como)?.cada ?? "mes", desde: s?.desde ?? m?.dia ?? hoy, hasta: s?.hasta ?? "",
    };
  });
  const pon = (campo: keyof typeof x) => (valor: string) => setX((y) => ({ ...y, [campo]: valor }));
  const cada = x.cada as Cada;
  const monto = leerMonto(x.monto);
  const nombre = x.nombre.trim();
  // si subió el precio, los pagos de antes se quedan como estaban; lo demás se corrige en todos (y se puede elegir)
  const otroPrecio = !!s && (monto !== s.monto || x.moneda !== s.moneda);
  const cambio = !!s && s.pagos > 0 && (otroPrecio || nombre !== s.nombre || x.tipo !== s.tipo || x.forma !== s.forma || x.region.trim() !== (s.region ?? "") || x.notas.trim() !== (s.notas ?? ""));
  const cuales = elegidos || (otroPrecio ? "proximos" : "todos");
  /** Lo que falta para poder guardar, y en qué campo. */
  const falta: [string, string] | null =
    monto == null ? ["mov-monto", x.monto.trim() ? "Escribe el monto solo con números: 120 o 45.50." : repite ? "Falta cuánto pagas." : "Falta cuánto fue."]
    : !nombre ? ["mov-nombre", repite ? "Falta qué es lo que pagas." : esGasto ? "Falta en qué se gastó." : "Falta quién dio."]
    : repite ? (!x.desde ? ["mov-desde", "Falta desde cuándo lo pagas."] : sigue ? null : !x.hasta ? ["mov-hasta", "Falta cuándo fue el último pago."] : x.hasta < x.desde ? ["mov-hasta", "El último pago no puede ser antes del primero."] : null)
    : !x.dia ? ["mov-dia", "Falta qué día fue."] : x.dia > hoy ? ["mov-dia", "El día no puede ser después de hoy."] : null;
  const error = guardar.error ?? suscribir.error;
  const guardando = guardar.isPending || suscribir.isPending;

  const enviar = (cerrar: () => void, otro = false) => {
    if (monto == null) return;
    guardar.reset();
    suscribir.reset();
    const datos = { nombre, tipo: x.tipo, monto, moneda: x.moneda, forma: x.forma, region: x.region.trim() || null, notas: x.notas.trim() || null };
    const cuanto = enMoneda(monto, x.moneda);
    if (repite) return suscribir.mutate({ id: s?.id, gasto: m?.id, todos: cambio && cuales === "todos", datos: { ...datos, cada, desde: x.desde, hasta: sigue ? null : x.hasta } }, {
      onSuccess: (r) => {
        alGuardar({
          que: "suscripcion", id: r.id, sobran: r.sobran ?? [], titulo: s ? "Suscripción corregida" : "Suscripción guardada",
          texto: s ? undefined : r.pagos ? `«${nombre}»: ${r.pagos === 1 ? "1 pago anotado" : `${r.pagos} pagos anotados`}. Los próximos se suman solos.` : `«${nombre}» se suma sola cuando toque.`,
        });
        cerrar();
      },
    });
    guardar.mutate({ clase, id: m?.id, otro, datos: { ...datos, dia: x.dia } }, {
      onSuccess: (r) => {
        if (r.repetido) return preguntar({ titulo: "Eso ya está anotado", detalle: `«${nombre}», ${cuanto}, el ${diaCorto(x.dia)}. ¿Lo anoto otra vez?`, boton: "Sí, otra vez", cancelar: "No, ya está", tono: "normal", accion: () => enviar(cerrar, true) });
        alGuardar({ que: "movimiento", clase, id: r.id ?? m?.id ?? 0, dia: x.dia, titulo: m ? "Corregido" : esGasto ? "Gasto anotado" : "Ofrenda anotada", texto: `«${nombre}», ${cuanto}, ${x.dia === hoy ? "hoy" : `el ${diaCorto(x.dia)}`}.` });
        cerrar();
      },
    });
  };
  const titulo = repite ? (s ? "Corregir la suscripción" : "Anotar una suscripción") : m ? (esGasto ? "Corregir el gasto" : "Corregir la ofrenda") : esGasto ? "Anotar un gasto" : "Anotar una ofrenda";
  return (
    <VentanaLado titulo={titulo} detalle={repite ? "Lo que se paga cada mes o cada año" : esGasto ? "Lo que pagó el ministerio" : "Diezmo, ofrenda, donación o misiones"} icono={repite ? Repeat : esGasto ? ReceiptText : HandCoins} alCerrar={alCerrar} testId="ventana-movimiento">
      {(cerrar) => ({
        cuerpo: (
          <form id="forma-movimiento" className="space-y-4" noValidate onSubmit={(e) => {
            e.preventDefault();
            if (guardando) return;
            if (!falta) return enviar(cerrar);
            setMirar(true);
            document.getElementById(falta[0])?.focus();
          }}>
            {m?.sola && <p className="ps-tarjeta text-sm">Llegó sola, con tarjeta: el monto, la forma y el día no se cambian.</p>}
            {m?.suscripcion && <p className="ps-tarjeta text-sm">Es un pago de una suscripción. Aquí solo cambias este pago.</p>}
            <Campo id="mov-monto" nombre={repite ? "Cuánto pagas cada vez" : "Cuánto"} ayuda={x.monto && monto == null ? "Escríbelo con números: 120 o 45.50." : undefined}>
              <div className="fz-monto-grande">
                <Input id="mov-monto" inputMode="decimal" autoComplete="off" placeholder="0" value={x.monto} disabled={m?.sola} onChange={(e) => pon("monto")(e.target.value)} className="ca-entrada" data-testid="mov-monto" />
                {m?.sola ? null : <Elegir valor={x.moneda} alCambiar={pon("moneda")} etiqueta="Moneda" testId="mov-moneda">{MONEDAS.map((y) => <option key={y}>{y}</option>)}</Elegir>}
              </div>
            </Campo>
            <Campo id="mov-nombre" nombre={repite ? "Qué es" : esGasto ? "En qué se gastó" : "Quién dio"}>
              <Input id="mov-nombre" list="mov-nombres" autoComplete="off" value={x.nombre} maxLength={160} placeholder={repite ? "Claude, GitHub, Render…" : esGasto ? "La luz del local" : "Nombre, o «Ofrenda del culto»"} onChange={(e) => pon("nombre")(e.target.value)} className="ca-entrada" data-testid="mov-nombre" />
              <datalist id="mov-nombres">{nombres.map((y) => <option key={y} value={y} />)}</datalist>
            </Campo>
            {esGasto && !s && !como && !abrir.repite && !m?.suscripcion && (
              <div className="ps-tarjeta p-2!">
                <div className="ca-si">
                  <label htmlFor="mov-repite"><b>Se paga cada mes o cada año</b><small>Una suscripción o un pago fijo: se anota una vez y se suma solo.</small></label>
                  <Switch id="mov-repite" checked={repite} onCheckedChange={setRepite} data-testid="mov-repite" />
                </div>
              </div>
            )}
            {repite ? (
              <>
                <div className="ca-dos">
                  <Campo id="mov-cada" nombre="Cada cuánto"><Elegir id="mov-cada" valor={x.cada} alCambiar={pon("cada")} testId="mov-cada"><Opciones de={CADA} /></Elegir></Campo>
                  <Campo id="mov-desde" nombre="Desde cuándo lo pagas"><Linea id="mov-desde" tipo="date" valor={x.desde} alCambiar={pon("desde")} testId="mov-desde" /></Campo>
                </div>
                <div className="ps-tarjeta space-y-3 p-2!">
                  <div className="ca-si">
                    <label htmlFor="mov-sigue"><b>Todavía lo pago</b><small>{sigue ? "Cada pago se anota solo cuando llega su día." : "No se anota ninguno después del último."}</small></label>
                    <Switch id="mov-sigue" checked={sigue} onCheckedChange={setSigue} data-testid="mov-sigue" />
                  </div>
                  {!sigue && <div className="px-2 pb-2"><Campo id="mov-hasta" nombre="Cuándo fue el último pago"><Linea id="mov-hasta" tipo="date" valor={x.hasta} alCambiar={pon("hasta")} testId="mov-hasta" /></Campo></div>}
                </div>
                {x.desde && (sigue || x.hasta >= x.desde) && <Cuentas desde={x.desde} cada={cada} hasta={sigue ? null : x.hasta} monto={monto} moneda={x.moneda} sumar={!s} />}
              </>
            ) : !m?.sola && <Campo id="mov-dia" nombre="Qué día" ayuda={x.dia > hoy ? "El día no puede ser después de hoy." : undefined}><Linea id="mov-dia" tipo="date" valor={x.dia} alCambiar={pon("dia")} testId="mov-dia" /></Campo>}
            <div className="ca-dos">
              <Campo id="mov-tipo" nombre={esGasto ? "De qué clase" : "Qué es"}><Elegir id="mov-tipo" valor={x.tipo} alCambiar={pon("tipo")} testId="mov-tipo"><Opciones de={esGasto ? TIPOS_GASTO : TIPOS_OFRENDA} /></Elegir></Campo>
              {!m?.sola && <Campo id="mov-forma" nombre={repite ? "Cómo se paga" : esGasto ? "Cómo se pagó" : "Cómo lo dio"}><Elegir id="mov-forma" valor={x.forma} alCambiar={pon("forma")} testId="mov-forma"><Opciones de={FORMAS} /></Elegir></Campo>}
            </div>
            <Campo id="mov-region" nombre="Región" opcional>
              <Input id="mov-region" list="mov-regiones" autoComplete="off" value={x.region} maxLength={80} placeholder="Texas, Venezuela, Perú…" onChange={(e) => pon("region")(e.target.value)} className="ca-entrada" data-testid="mov-region" />
              <datalist id="mov-regiones">{regiones.map((y) => <option key={y} value={y} />)}</datalist>
            </Campo>
            <Campo id="mov-notas" nombre="Notas" opcional valor={x.notas} tope={600}><Parrafo id="mov-notas" valor={x.notas} alCambiar={pon("notas")} tope={600} lineas={3} testId="mov-notas" /></Campo>
            {cambio && (
              <Campo id="mov-cuales" nombre="En cuáles pagos cambia" ayuda={otroPrecio ? "Si subió o bajó el precio, elige «Solo en los próximos»." : undefined}>
                <Elegir id="mov-cuales" valor={cuales} alCambiar={setElegidos} testId="mov-cuales"><option value="proximos">Solo en los próximos</option><option value="todos">En todos, también los de antes</option></Elegir>
              </Campo>
            )}
          </form>
        ),
        pie: (
          <>
            {mirar && falta ? <p role="alert" data-testid="mov-falta">{falta[1]}</p> : error && !guardando ? <p role="alert" data-testid="mov-error">No se guardó. {error.message}</p> : null}
            <button type="submit" form="forma-movimiento" className="ps-boton h-12! w-full" disabled={guardando} data-testid="mov-guardar">{guardando && <Loader2 className="animate-spin" aria-hidden="true" />}{m || s ? "Guardar los cambios" : repite ? "Guardar la suscripción" : esGasto ? "Anotar el gasto" : "Anotar la ofrenda"}</button>
            {ventana}
          </>
        ),
      })}
    </VentanaLado>
  );
}
