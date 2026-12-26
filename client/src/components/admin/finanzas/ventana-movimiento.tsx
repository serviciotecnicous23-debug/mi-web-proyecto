// La ventana para anotar o corregir una ofrenda o un gasto.
import { useState } from "react";
import { HandCoins, Loader2, ReceiptText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { FORMAS, MONEDAS, TIPOS_GASTO, TIPOS_OFRENDA, leerMonto, type Clase, type Movimiento } from "@shared/finanzas";
import { diaDeLaSede } from "@shared/visitas";
import { Campo, Elegir, Linea, Parrafo, VentanaLado } from "../campos";
import { useMovimientos } from "./api-finanzas";

const Opciones = ({ de }: { de: Record<string, string> }) => <>{Object.entries(de).map(([id, texto]) => <option key={id} value={id}>{texto}</option>)}</>;

export function VentanaMovimiento({ clase, corregir: m, nombres, regiones, alCerrar }: {
  clase: Clase;
  corregir?: Movimiento;
  /** Los que ya se anotaron, para no escribirlos otra vez. */
  nombres: string[];
  regiones: string[];
  alCerrar: () => void;
}) {
  const esGasto = clase === "gasto";
  const { toast } = useToast();
  const { guardar } = useMovimientos();
  const [x, setX] = useState({
    monto: m ? String(m.monto) : "", moneda: m?.moneda ?? "USD", nombre: m?.nombre ?? "", tipo: m?.tipo ?? (esGasto ? "local" : "diezmo"), forma: m?.forma ?? "efectivo",
    dia: m?.dia ?? diaDeLaSede(), region: m?.region ?? "", notas: m?.notas ?? "",
  });
  const pon = (campo: keyof typeof x) => (valor: string) => setX((y) => ({ ...y, [campo]: valor }));
  const monto = leerMonto(x.monto);
  const listo = monto != null && x.nombre.trim() !== "" && x.dia !== "" && x.dia <= diaDeLaSede();
  return (
    <VentanaLado titulo={m ? (esGasto ? "Corregir el gasto" : "Corregir la ofrenda") : esGasto ? "Anotar un gasto" : "Anotar una ofrenda"} detalle={esGasto ? "Lo que pagó el ministerio" : "Diezmo, ofrenda, donación o misiones"} icono={esGasto ? ReceiptText : HandCoins} alCerrar={alCerrar} testId="ventana-movimiento">
      {(cerrar) => ({
        cuerpo: (
          <form id="forma-movimiento" className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            if (!listo || guardar.isPending) return;
            guardar.mutate({ clase, id: m?.id, datos: { ...x, monto, nombre: x.nombre.trim(), region: x.region.trim() || null, notas: x.notas.trim() || null } }, {
              onSuccess: () => { toast({ title: m ? "Corregido" : esGasto ? "Gasto anotado" : "Ofrenda anotada" }); cerrar(); },
              onError: (err) => toast({ title: "No se guardó", description: err.message, variant: "destructive" }),
            });
          }}>
            {m?.sola && <p className="ps-tarjeta text-sm">Llegó sola, con tarjeta: el monto, la forma y el día no se cambian.</p>}
            <Campo id="mov-monto" nombre="Cuánto" ayuda={x.monto && monto == null ? "Escríbelo con números: 120 o 45.50." : undefined}>
              <div className="fz-monto-grande">
                <Input id="mov-monto" inputMode="decimal" autoComplete="off" placeholder="0" value={x.monto} disabled={m?.sola} onChange={(e) => pon("monto")(e.target.value)} className="ca-entrada" data-testid="mov-monto" />
                {m?.sola ? null : <Elegir valor={x.moneda} alCambiar={pon("moneda")} etiqueta="Moneda" testId="mov-moneda">{MONEDAS.map((y) => <option key={y}>{y}</option>)}</Elegir>}
              </div>
            </Campo>
            <Campo id="mov-nombre" nombre={esGasto ? "En qué se gastó" : "Quién dio"}>
              <Input id="mov-nombre" list="mov-nombres" autoComplete="off" value={x.nombre} maxLength={160} placeholder={esGasto ? "La luz del local" : "Nombre, o «Ofrenda del culto»"} onChange={(e) => pon("nombre")(e.target.value)} className="ca-entrada" data-testid="mov-nombre" />
              <datalist id="mov-nombres">{nombres.map((y) => <option key={y} value={y} />)}</datalist>
            </Campo>
            <div className="ca-dos">
              <Campo id="mov-tipo" nombre="Qué es"><Elegir id="mov-tipo" valor={x.tipo} alCambiar={pon("tipo")} testId="mov-tipo"><Opciones de={esGasto ? TIPOS_GASTO : TIPOS_OFRENDA} /></Elegir></Campo>
              {!m?.sola && <Campo id="mov-forma" nombre={esGasto ? "Cómo se pagó" : "Cómo lo dio"}><Elegir id="mov-forma" valor={x.forma} alCambiar={pon("forma")} testId="mov-forma"><Opciones de={FORMAS} /></Elegir></Campo>}
            </div>
            {!m?.sola && <Campo id="mov-dia" nombre="Qué día" ayuda={x.dia > diaDeLaSede() ? "El día no puede ser después de hoy." : undefined}><Linea id="mov-dia" tipo="date" valor={x.dia} alCambiar={pon("dia")} testId="mov-dia" /></Campo>}
            <Campo id="mov-region" nombre="Región" opcional>
              <Input id="mov-region" list="mov-regiones" autoComplete="off" value={x.region} maxLength={80} placeholder="Texas, Venezuela, Perú…" onChange={(e) => pon("region")(e.target.value)} className="ca-entrada" data-testid="mov-region" />
              <datalist id="mov-regiones">{regiones.map((y) => <option key={y} value={y} />)}</datalist>
            </Campo>
            <Campo id="mov-notas" nombre="Notas" opcional valor={x.notas} tope={600}><Parrafo id="mov-notas" valor={x.notas} alCambiar={pon("notas")} tope={600} lineas={3} testId="mov-notas" /></Campo>
          </form>
        ),
        pie: <button type="submit" form="forma-movimiento" className="ps-boton h-12! w-full" disabled={!listo || guardar.isPending} data-testid="mov-guardar">{guardar.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}{m ? "Guardar los cambios" : esGasto ? "Anotar el gasto" : "Anotar la ofrenda"}</button>,
      })}
    </VentanaLado>
  );
}
