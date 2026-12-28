// Personas → Actividad (27-dic-2026: «saber quién entra, desde qué hora, cuánto dura y quién está más interesado»). Arriba,
// quién está en la página ahora; después las fechas y todas las personas, de más a menos tiempo; debajo, las cifras con su
// gráfico. Al tocar a una persona se abre su ventana, con cada visita suya. Las cuentas se hacen en server/actividad.ts.
import { useMemo, useState } from "react";
import { Activity, ArrowDownUp, Clock, Download, Loader2, Plus, RefreshCw, Search, ShieldCheck, Timer, Users, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { MEDIDAS_ACTIVIDAD, ORDENES_ACTIVIDAD, PLAZOS_ACTIVIDAD, fechasDelPlazo, ordenarActivas, suNombre, type Actividad, type MedidaActividad, type OrdenActividad } from "@shared/actividad";
import { cambioDe, horaEnPalabras, masDias } from "@shared/admin-resumen";
import { contiene } from "@shared/buscar-texto";
import { NOMBRE_GRANO, cifraDe, nombreDeFechas } from "@shared/informe";
import { tiempoDe } from "@shared/ratos";
import { Cargando } from "../campos";
import { conMayuscula, ejeDeTramos, enFecha, nombresDeTramos, useFechasCon } from "../informe/elegir-fechas";
import "../informe/informe.css";
import { ChipCambio } from "../inicio/cifras";
import { GraficoTramos } from "../inicio/grafico-tramos";
import "../inicio/inicio.css";
import { FiltroLista } from "../miembros/filtros";
import "../personas-piezas";
import { descargarActividad, useActividad } from "./api-actividad";
import { EnLaPaginaAhora, FilaActiva } from "./piezas-actividad";

const DE_ACTIVIDAD = { lista: PLAZOS_ACTIVIDAD, fechasDe: fechasDelPlazo };
const ICONO: Record<MedidaActividad, LucideIcon> = { personas: Users, tiempo: Clock, promedio: Timer };
const HORAS = Array.from({ length: 24 }, (_, h) => horaEnPalabras(h));
const DE_A = 12;
/** Desde cuántas personas hace falta el buscador. */
const MUCHAS = 8;
const PASO_A_PASO = { hora: "Hora por hora", dia: "Día por día", semana: "Semana por semana", mes: "Mes por mes" } as const;

/** Cómo se llaman esas fechas y las de antes, y con qué se compara («3 más que en…»). */
function enPalabras(a: Actividad): { ahora: string; antes: string; frase: string } {
  if (a.desde !== a.hasta) return { ahora: conMayuscula(nombreDeFechas(a)), antes: conMayuscula(nombreDeFechas(a.antes)), frase: "las fechas de antes" };
  if (a.desde === a.hoy) return { ahora: "Hoy", antes: "Ayer, hasta esta hora", frase: "el día de ayer hasta esta hora" };
  return { ahora: a.desde === masDias(a.hoy, -1) ? "Ayer" : conMayuscula(nombreDeFechas(a)), antes: conMayuscula(nombreDeFechas(a.antes)), frase: "el día de antes" };
}

const DIA_Y_MES = { day: "numeric", month: "long" } as const;
/** Desde qué día se sabe cada cosa. */
const desdeCuando = (mide: string, anota: string) =>
  anota < mide
    ? `Quién entra se anota desde el ${enFecha(anota, DIA_Y_MES)}, y cuánto tiempo está, desde el ${enFecha(mide, DIA_Y_MES)}.`
    : `Quién entra y cuánto tiempo está se anota desde el ${enFecha(mide, DIA_Y_MES)}.`;

function Cifras({ a }: { a: Actividad }) {
  const [elegida, setCual] = useState<MedidaActividad>("personas");
  // de antes de que se midiera el tiempo solo se sabe quién vino: nada de «0 min»
  const medidas = MEDIDAS_ACTIVIDAD.filter((d) => !d.tiempo || (a.mideDesde != null && a.hasta >= a.mideDesde));
  const def = medidas.find((d) => d.id === elegida) ?? medidas[0];
  const cual = def.id;
  const p = enPalabras(a);
  const cambio = (d: typeof def) => cambioDe(a.series[d.id].total, a.series[d.id].antes, p.frase, (n) => cifraDe(d, n));
  const { grano } = a;
  // los tramos de antes de anotarlo no son ceros: no se sabe, y no se dibujan
  const seSabe = def.tiempo ? a.mideDesde : a.anotaDesde;
  const desde = Math.max(0, a.tramos.findIndex((t) => !seSabe || t.fin >= seSabe));
  const serie = { ...a.series[cual], valores: a.series[cual].valores.slice(desde), valoresAntes: a.series[cual].valoresAntes.slice(desde) };
  const tramos = a.tramos.slice(desde);
  return (
    <section className="space-y-3 pt-2" aria-label={PASO_A_PASO[grano]} data-testid="actividad-cifras">
      <h3 className="ig-h2">{PASO_A_PASO[grano]}</h3>
      {medidas.length > 1 && <div className="ig-tejas in-tejas ra-tejas" style={{ "--cuantas": medidas.length } as React.CSSProperties} role="group" aria-label="Qué ver en el gráfico">
        {medidas.map((d) => {
          const Icono = ICONO[d.id];
          return (
            <button key={d.id} type="button" className="ig-teja" aria-pressed={cual === d.id} onClick={() => setCual(d.id)} title={d.que} data-testid={`actividad-medida-${d.id}`}>
              <span><Icono aria-hidden="true" />{d.texto}</span>
              <b>{cifraDe(d, a.series[d.id].total)}</b>
              <ChipCambio c={cambio(d)} />
            </button>
          );
        })}
      </div>}
      <GraficoTramos
        key={`${cual}-${a.desde}-${a.hasta}`} id={cual} def={def} serie={serie} porCada={grano === "hora" ? "hora" : NOMBRE_GRANO[grano]}
        nombres={grano === "hora" ? HORAS.map((h, i) => `de ${h} a ${HORAS[(i + 1) % 24]}`) : nombresDeTramos({ ...a, tramos, grano })}
        ejes={grano === "hora" ? HORAS : ejeDeTramos({ ...a, tramos, grano })}
        detalle={[cambio(def)?.largo, def.que].filter(Boolean).join(" ")} ahora={p.ahora} antes={p.antes}
      />
    </section>
  );
}

export function PanelActividad({ alVer }: { /** Abre la ventana de una persona, en su actividad. */ alVer: (id: number) => void }) {
  const { toast } = useToast();
  const telefono = useIsMobile();
  const { fechas, mandos } = useFechasCon(DE_ACTIVIDAD, "hoy");
  const [equipo, setEquipo] = useState(false);
  const [orden, setOrden] = useState<OrdenActividad>("tiempo");
  const [texto, setTexto] = useState("");
  const [cuantas, setCuantas] = useState(DE_A);
  const [bajando, setBajando] = useState(false);
  const q = useActividad(fechas, equipo);
  const a = q.data;
  const unDia = !!a && a.desde === a.hasta;
  // (en unas fechas que ya pasaron no se marca quién está ahora: ahí va a qué hora entró y salió ese día)
  const enLinea = useMemo(() => new Set(a && a.hasta === a.hoy ? a.ahora.map((p) => p.id) : []), [a]);
  const visibles = useMemo(() => ordenarActivas(a?.personas ?? [], orden).filter((p) => contiene(texto, suNombre(p), p.username)), [a, orden, texto]);
  const tope = Math.max(0, ...(a?.personas ?? []).map((p) => p.segundos));

  const excel = async () => {
    if (!fechas) return;
    setBajando(true);
    try {
      await descargarActividad(fechas, equipo);
      toast({ title: "Reporte descargado", description: "Un libro de Excel con cada persona y cada visita: cuándo entró, cuándo salió y cuánto estuvo." });
    } catch (e) {
      toast({ title: "No se pudo descargar", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBajando(false);
    }
  };

  return (
    <section className="pa pa-sitio space-y-3" aria-label="La actividad de cada persona" data-testid="panel-actividad">
      <header className="ps-parte">
        <i aria-hidden="true"><Activity /></i>
        <div>
          <h2>Actividad</h2>
          <p>Quién entra y cuánto tiempo está</p>
        </div>
        <button type="button" className="ps-suave px-3!" disabled={bajando || !fechas || !a?.personas.length} onClick={() => void excel()} aria-label="Descargar en Excel" title="Descargar en Excel" data-testid="actividad-excel">
          {bajando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />}{telefono ? "" : " Descargar en Excel"}
        </button>
      </header>

      {a && <EnLaPaginaAhora gente={a.ahora} alVer={alVer} />}
      {mandos}

      {q.isError && !a ? (
        <div className="ps-tarjeta space-y-3 text-center" role="alert">
          <p className="text-sm">{q.error.message}</p>
          <button type="button" className="ps-suave mx-auto px-4!" onClick={() => void q.refetch()}><RefreshCw aria-hidden="true" />Probar otra vez</button>
        </div>
      ) : !a ? <Cargando que="la actividad" /> : (
        <div className="space-y-3 transition-opacity" style={{ opacity: q.isPlaceholderData ? 0.55 : 1 }} aria-busy={q.isPlaceholderData}>
          {a.personas.length > 0 && (
            <p className="ra-frase ra-total" data-testid="actividad-total">
              <span>
                <b>{a.personas.length === 1 ? "1 persona" : `${a.personas.length.toLocaleString("es")} personas`}</b>
                {a.series.tiempo.total > 0 && <>{a.personas.length === 1 ? " estuvo " : " estuvieron "}<b>{tiempoDe(a.series.tiempo.total)}</b>{a.personas.length > 1 && " entre todas"}</>}
              </span>
            </p>
          )}
          <div className="mi-buscar">
            {(a.personas.length > MUCHAS || texto) && (
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <Input value={texto} onChange={(e) => { setTexto(e.target.value); setCuantas(DE_A); }} placeholder="Buscar a una persona" aria-label="Buscar a una persona" className="h-11 rounded-xl pl-9 text-[16px]" data-testid="actividad-buscar" />
              </div>
            )}
            <div className="mi-filtros" role="group" aria-label="Cómo verlas">
              <FiltroLista icono={ArrowDownUp} nombre={ORDENES_ACTIVIDAD.find((o) => o.id === orden)!.texto} siempre valor={orden} opciones={unDia ? ORDENES_ACTIVIDAD.filter((o) => o.id !== "dias" || orden === "dias") : ORDENES_ACTIVIDAD} alElegir={(v) => setOrden(v as OrdenActividad)} testId="actividad-orden" />
              {(a.delEquipo > 0 || equipo) && (
                <button type="button" className="mi-filtro" data-puesto={equipo ? "" : undefined} aria-pressed={equipo} onClick={() => setEquipo((x) => !x)} title={equipo ? "Dejar de ver a quienes administran la web" : "Ver también a quienes administran la web"} data-testid="actividad-equipo">
                  {equipo ? <><ShieldCheck aria-hidden="true" />Con la Administración</> : <><Plus aria-hidden="true" />{`Administración (${a.delEquipo})`}</>}
                </button>
              )}
            </div>
          </div>

          {visibles.length ? (
            <ul className="pa-lista" data-testid="actividad-lista">
              {visibles.slice(0, cuantas).map((p) => <FilaActiva key={p.id} p={p} unDia={unDia} tope={tope} sigue={enLinea.has(p.id)} conUltima={orden === "reciente"} todoMedido={!!a.mideDesde && a.desde >= a.mideDesde} alVer={alVer} />)}
            </ul>
          ) : (
            <p className="ps-tarjeta text-center text-sm text-[var(--ac-texto-2)]" data-testid="actividad-nadie">{a.personas.length ? "Nadie coincide con lo que buscas." : a.desde === a.hoy ? "Hoy todavía no ha entrado nadie con su cuenta." : a.anotaDesde && a.hasta < a.anotaDesde ? `De esas fechas no hay registro: quién entra se anota desde el ${enFecha(a.anotaDesde, DIA_Y_MES)}.` : "Nadie entró con su cuenta en esas fechas."}</p>
          )}
          {visibles.length > cuantas && (
            <button type="button" className="ps-suave h-12! w-full" onClick={() => setCuantas((n) => n + 3 * DE_A)} data-testid="actividad-mas">{visibles.length - cuantas <= 3 * DE_A ? `Ver a las ${visibles.length - cuantas} que faltan` : `Ver ${3 * DE_A} más (quedan ${(visibles.length - cuantas).toLocaleString("es")})`}</button>
          )}

          {a.personas.length > 0 && <Cifras a={a} />}

          <div className="ra-nota space-y-1.5" data-testid="actividad-notas">
            {a.mideDesde && a.desde <= a.mideDesde && a.personas.length > 0 && <p data-testid="actividad-mide-desde">{desdeCuando(a.mideDesde, a.anotaDesde ?? a.mideDesde)}</p>}
            {a.sinCuenta > 0 && <p>{a.sinCuenta === 1 ? "Además hubo 1 visita de alguien que no entró con su cuenta: no se sabe quién es." : `Además hubo unas ${a.sinCuenta.toLocaleString("es")} visitas de quienes no entraron con su cuenta: no se sabe quiénes son.`}</p>}
            <p>El tiempo cuenta solo con la página a la vista y en uso. Oír la radio con el teléfono bloqueado no se cuenta. Las horas son las de Texas.</p>
          </div>
        </div>
      )}
    </section>
  );
}
