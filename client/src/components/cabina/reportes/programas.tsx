// «Programas»: las cifras de las fechas elegidas, su gráfica y una tarjeta por cada programa. Dentro de la Cabina suma las
// transmisiones de la emisora que son de antes de que hubiera diario.
import { useMemo, useState, type CSSProperties } from "react";
import { CalendarClock, ChevronRight, Clock, Headphones, Mail, Mic, Users, type LucideIcon } from "lucide-react";
import { Link } from "wouter";
import { MEDIDAS_RADIO, diaEnPalabras, duracionCorta, horaDe, totalesDe, type MedidaRadio, type ProgramaDeLista, type Resumen, type Totales } from "@shared/cabina-reportes";
import { transmisionesSinDiario } from "@shared/cabina-reportes-radio";
import { cambioDe } from "@shared/admin-resumen";
import { NOMBRE_GRANO, cifraDe, granoDe, nombreDeFechas, tramosDeFechas, type Fechas } from "@shared/informe";
import { diaDeLaSede } from "@shared/visitas";
import { Cargando } from "@/components/admin/campos";
import { conMayuscula, ejeDeTramos, nombresDeTramos } from "@/components/admin/informe/elegir-fechas";
import { ChipCambio } from "@/components/admin/inicio/cifras";
import { GraficoTramos } from "@/components/admin/inicio/grafico-tramos";
import "@/components/admin/inicio/inicio.css";
import { enLaCabina } from "@/lib/incrustado";
import { AbrirLaCabina, Fallo, Vacio, cuantos, usePlazos, type Plazo } from "./comun";
import { useProgramas, useTransmisiones } from "./datos";

type Tarjeta = Pick<ProgramaDeLista, "clave" | "tipo" | "titulo" | "habla" | "empezo" | "fin" | "ahora" | "resumen" | "oyeron"> & { deAntes?: boolean };
const ICONO: Record<MedidaRadio, LucideIcon> = { programas: Mic, tiempo: Clock, oyentes: Headphones, mensajes: Mail, invitados: Users };
const VACIO: Resumen = { dura: 0, voz: 0, musica: 0, invitadosHablan: 0, canciones: [], fondos: [], separadores: [], sonidos: [], cortes: [], salidas: [], oyentes: { max: 0, promedio: null, cuando: null, con: null }, invitados: [] };
const FRASE_DE_ANTES: Record<Plazo, string> = { hoy: "el día de ayer", semana: "los 7 días de antes", mes: "los 30 días de antes", todo: "las fechas de antes" };
const PASO_A_PASO = { hora: "Hora por hora", dia: "Día por día", semana: "Semana por semana", mes: "Mes por mes" } as const;

export function TarjetaDePrograma({ p }: { p: Tarjeta }) {
  const s = p.resumen, titulo = p.titulo || (p.tipo === "vivo" ? "Programa sin título" : "Grabación sin título");
  const invitados = s.invitados.map((i) => i.n);
  return (
    <li className="pa-fila">
      <Link href={`/cabina/reportes/${p.clave}`} className="pa-toque" aria-label={`Ver el reporte de ${titulo}`} onClick={() => window.scrollTo(0, 0)} />
      <div className="rp-programa" data-testid="tarjeta-programa">
        <div>
          <p className="rp-chips">
            <span data-tono={p.tipo}>{p.tipo === "vivo" ? "En vivo" : "Grabado"}</span>
            {p.ahora && <span data-tono="ahora">{p.tipo === "vivo" ? "Al aire ahora" : "Grabando ahora"}</span>}
            {p.deAntes && <span>De antes de los reportes</span>}
          </p>
          <h3>{titulo}</h3>
          <p className="rp-pie">{`${diaEnPalabras(p.empezo)} · ${horaDe(p.empezo)}${p.habla ? ` · ${p.habla}` : ""}`}</p>
          <p className="rp-datos">
            <span><Clock aria-hidden="true" />{duracionCorta(s.dura)}</span>
            {p.oyeron > 0 ? <span><Headphones aria-hidden="true" />{cuantos(p.oyeron, "oyó", "oyeron")}</span>
              : s.oyentes.max > 0 && <span><Headphones aria-hidden="true" />{`hasta ${s.oyentes.max} a la vez`}</span>}
            {!!s.mensajes?.total && <span><Mail aria-hidden="true" />{cuantos(s.mensajes.total, "mensaje", "mensajes")}</span>}
            {invitados.length > 0 && <span><Users aria-hidden="true" />{invitados.length > 2 ? `${invitados.length} invitados` : `Con ${invitados.join(" y ")}`}</span>}
          </p>
        </div>
        <ChevronRight className="rp-flecha" aria-hidden="true" />
      </div>
    </li>
  );
}

function Cifras({ lista, antes, fechas, plazo, primero }: { lista: Tarjeta[]; antes: Totales | null; fechas: Fechas; plazo: Plazo; primero: number }) {
  const [elegida, elegir] = useState<MedidaRadio>("programas");
  const total = totalesDe(lista);
  // con pocos datos, solo las cifras que dicen algo
  const medidas = MEDIDAS_RADIO.filter((d) => d.id === "programas" || total[d.id] > 0);
  const def = medidas.find((d) => d.id === elegida) ?? medidas[0];
  const desde = plazo === "todo" ? diaDeLaSede(new Date(primero)) : fechas.desde;
  const rango = { desde, hasta: fechas.hasta };
  const grano = granoDe(rango);
  const tramos = tramosDeFechas(rango, grano);
  const valores = tramos.map((t) => totalesDe(lista.filter((p) => {
    const d = diaDeLaSede(new Date(p.empezo));
    return d >= t.inicio && d <= t.fin;
  }))[def.id]);
  const hoy = diaDeLaSede();
  const cambio = (id: MedidaRadio) => (antes && plazo !== "todo" ? cambioDe(total[id], antes[id], FRASE_DE_ANTES[plazo], (n) => cifraDe(MEDIDAS_RADIO.find((d) => d.id === id)!, n)) : null);
  return (
    <section className="space-y-3" aria-label="Las cifras" data-testid="reportes-cifras">
      <div className="ig-tejas rp-tejas" style={{ "--cuantas": medidas.length } as CSSProperties} role="group" aria-label="Qué ver en el gráfico">
        {medidas.map((d) => {
          const Icono = ICONO[d.id];
          return (
            <button key={d.id} type="button" className="ig-teja" aria-pressed={def.id === d.id} onClick={() => elegir(d.id)} title={d.que} data-testid={`reportes-medida-${d.id}`}>
              <span><Icono aria-hidden="true" />{d.texto}</span>
              <b>{cifraDe(d, total[d.id])}</b>
              <ChipCambio c={cambio(d.id)} />
            </button>
          );
        })}
      </div>
      {tramos.length > 1 && lista.length > 1 && (
        <>
          <h3 className="ig-h2">{PASO_A_PASO[grano]}</h3>
          <GraficoTramos
            key={`${def.id}-${desde}-${fechas.hasta}`} id={def.id} def={def} porCada={NOMBRE_GRANO[grano]}
            serie={{ total: total[def.id], antes: null, valores, valoresAntes: [] }}
            nombres={nombresDeTramos({ tramos, grano, hoy })} ejes={ejeDeTramos({ tramos, grano, hoy })}
            detalle={def.que} ahora={conMayuscula(nombreDeFechas(rango))} antes=""
          />
        </>
      )}
    </section>
  );
}

export function Programas() {
  const { plazo, fechas, mandos } = usePlazos("programas", "mes");
  const q = useProgramas(fechas);
  const tx = useTransmisiones();
  const [cuantas, setCuantas] = useState(15);
  const deAntes = useMemo<Tarjeta[]>(() => {
    if (!q.data || !tx.data) return [];
    const { desde, hasta, programas } = q.data;
    const enFechas = tx.data.filter((t) => {
      const d = diaDeLaSede(new Date(t.desde * 1000));
      return d >= desde && d <= hasta;
    });
    return transmisionesSinDiario(enFechas, programas).map((t) => {
      const dura = Math.round(t.hasta! - t.desde);
      return { clave: `t${t.id}`, tipo: "vivo", titulo: t.t, habla: t.s || t.a, empezo: t.desde * 1000, fin: t.hasta! * 1000, ahora: false, oyeron: 0, deAntes: true, resumen: { ...VACIO, dura } };
    });
  }, [q.data, tx.data]);
  const lista = useMemo(() => [...(q.data?.programas ?? []), ...deAntes].sort((a, b) => b.empezo - a.empezo), [q.data, deAntes]);

  return (
    <div className="space-y-3">
      {mandos}
      {q.isError && !q.data ? <Fallo error={q.error} alProbar={() => void q.refetch()} />
        : !q.data || !fechas ? <Cargando que="los programas" />
          : lista.length === 0 ? (
            <Vacio icono={CalendarClock} titulo={plazo === "hoy" ? "Hoy no ha habido programas" : "No hay programas en esas fechas"} testId="sin-programas">
              <p>Cuando salgas al aire o grabes desde la Cabina, aquí queda el reporte de cada programa.</p>
              {!enLaCabina() && <AbrirLaCabina />}
            </Vacio>
          ) : (
            <div className="space-y-3 transition-opacity" style={{ opacity: q.isPlaceholderData ? 0.55 : 1 }} aria-busy={q.isPlaceholderData}>
              <Cifras lista={lista} antes={deAntes.length ? null : q.data.antes} fechas={fechas} plazo={plazo} primero={Math.min(...lista.map((p) => p.empezo))} />
              <ul className="pa-lista" data-testid="lista-programas">{lista.slice(0, cuantas).map((p) => <TarjetaDePrograma key={p.clave} p={p} />)}</ul>
              {lista.length > cuantas && <button type="button" className="rp-mas" onClick={() => setCuantas((n) => n + 30)}>{`Ver más (quedan ${lista.length - cuantas})`}</button>}
            </div>
          )}
    </div>
  );
}
