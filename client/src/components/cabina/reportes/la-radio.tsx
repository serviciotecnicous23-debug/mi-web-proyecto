// «La radio»: todo el día, no solo los programas. Sale del historial de la emisora, que solo la Cabina puede pedir.
import { useMemo } from "react";
import { HeartHandshake, ListMusic, Music, Radio, UserMinus } from "lucide-react";
import { resumenDeRadio, type CancionDeRadio } from "@shared/cabina-reportes-radio";
import { horaEnPalabras, masDias } from "@shared/admin-resumen";
import type { DefMedida } from "@shared/informe";
import { tiempoDe } from "@shared/ratos";
import { Cargando } from "@/components/admin/campos";
import { enFecha } from "@/components/admin/informe/elegir-fechas";
import { Barras } from "@/components/admin/inicio/barras";
import { GraficoTramos } from "@/components/admin/inicio/grafico-tramos";
import "@/components/admin/inicio/inicio.css";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { enLaCabina } from "@/lib/incrustado";
import { AbrirLaCabina, Fallo, Vacio, usePlazos } from "./comun";
import { useHistorial } from "./datos";

const HORAS = Array.from({ length: 24 }, (_, h) => horaEnPalabras(h));
const DE_PROMEDIO: DefMedida = { id: "promedio", texto: "Oyentes", uno: "oyente de promedio", varios: "oyentes de promedio", que: "" };
const EL_MEJOR: DefMedida = { id: "max", texto: "Oyentes", uno: "oyente a la vez", varios: "oyentes a la vez", que: "" };

const Cambios = ({ lista }: { lista: CancionDeRadio[] }) => (
  <ul className="rp-cambios">
    {lista.map((c) => (
      <li key={`${c.t}|${c.a}`}>
        <span><b>{c.t}</b>{c.a && <small>{c.a}</small>}</span>
        <em data-sube={c.cambio > 0 || undefined}>{`${c.cambio > 0 ? "+" : "−"}${Math.abs(c.cambio).toLocaleString("es-US")}`}</em>
      </li>
    ))}
  </ul>
);

function DeLaCabina() {
  const { plazo, fechas, mandos } = usePlazos("radio", "semana", ["semana", "mes", "todo"]);
  // (la emisora guarda unos dos meses)
  const desde = fechas ? (plazo === "todo" ? masDias(fechas.hasta, -59) : fechas.desde) : "";
  const ahora = Math.floor(Date.now() / 1000);
  const q = useHistorial(desde ? Math.floor(Date.parse(`${desde}T06:00:00Z`) / 1000) : 0, ahora, !!desde);
  const r = useMemo(() => resumenDeRadio(q.data ?? []), [q.data]);
  const dias = r.porDia.map((d) => enFecha(d.dia, { weekday: "long", day: "numeric", month: "long" }));
  const conGente = r.porDia.some((d) => d.max > 0);
  return (
    <div className="space-y-3">
      {mandos}
      {q.isError && !q.data ? <Fallo error={q.error} alProbar={() => void q.refetch()} />
        : !q.data ? <Cargando que="lo que ha sonado" />
          : r.sonadas === 0 ? <Vacio icono={Radio} titulo="La emisora no tiene nada anotado en esas fechas" testId="radio-vacia" />
            : (
              <>
                {conGente && (
                  <>
                    <h3 className="ig-h2">Cuánta gente oye, por hora</h3>
                    <GraficoTramos
                      key={`h-${desde}`} id="por-hora" def={DE_PROMEDIO} porCada="hora" serie={{ total: Math.max(0, ...r.porHora.map((x) => x ?? 0)), antes: null, valores: r.porHora.map((x) => x ?? 0), valoresAntes: [] }}
                      nombres={HORAS.map((h, i) => `de ${h} a ${HORAS[(i + 1) % 24]}`)} ejes={HORAS} detalle="En su mejor hora del día (hora de Texas)." ahora="" antes=""
                    />
                    {r.porDia.length > 1 && (
                      <>
                        <h3 className="ig-h2">Lo más que hubo cada día</h3>
                        <GraficoTramos
                          key={`d-${desde}`} id="por-dia" def={EL_MEJOR} porCada="día" serie={{ total: Math.max(0, ...r.porDia.map((d) => d.max)), antes: null, valores: r.porDia.map((d) => d.max), valoresAntes: [] }}
                          nombres={dias} ejes={r.porDia.map((d) => enFecha(d.dia, { day: "numeric", month: "short" }))} detalle="En el mejor momento de esas fechas." ahora="" antes=""
                        />
                      </>
                    )}
                  </>
                )}
                {r.masSonadas.length > 0 && (
                  <section className="ps-tarjeta" data-testid="mas-sonadas">
                    <TituloCuenta icono={Music}>Lo que más sonó</TituloCuenta>
                    <Barras corta={8} de={0} cifra={(n) => (n === 1 ? "1 vez" : `${n} veces`)} filas={r.masSonadas.map((c) => ({ nombre: c.a ? `${c.t} · ${c.a}` : c.t, n: c.veces }))} />
                  </section>
                )}
                {r.listas.length > 0 && (
                  <section className="ps-tarjeta" data-testid="listas-que-suenan">
                    <TituloCuenta icono={ListMusic}>Qué listas suenan más</TituloCuenta>
                    <Barras de={0} cifra={tiempoDe} filas={r.listas.map((l) => ({ nombre: l.nombre, n: l.s }))} />
                  </section>
                )}
                {r.quedaron.length > 0 && (
                  <section className="ps-tarjeta" data-testid="se-quedaron">
                    <TituloCuenta icono={HeartHandshake}>Con estas se quedaron</TituloCuenta>
                    <p className="rp-nota">Oyentes que se suman, de promedio, cada vez que suena.</p>
                    <Cambios lista={r.quedaron} />
                  </section>
                )}
                {r.seFueron.length > 0 && (
                  <section className="ps-tarjeta" data-testid="se-fueron">
                    <TituloCuenta icono={UserMinus}>Con estas se fueron</TituloCuenta>
                    <p className="rp-nota">Oyentes que se van, de promedio, cada vez que suena.</p>
                    <Cambios lista={r.seFueron} />
                  </section>
                )}
              </>
            )}
    </div>
  );
}

export function LaRadioTodoElDia() {
  if (!enLaCabina()) {
    return (
      <Vacio icono={Radio} titulo="Esto se ve desde la Cabina" testId="radio-desde-la-cabina">
        <p>Allí se ve cuánta gente oye a cada hora, lo que más suena y con qué canciones se quedan.</p>
        <AbrirLaCabina />
      </Vacio>
    );
  }
  return <DeLaCabina />;
}
