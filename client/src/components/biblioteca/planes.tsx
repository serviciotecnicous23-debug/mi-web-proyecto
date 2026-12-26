// Los planes de lectura: los que cada quien lleva (con lo que toca hoy), los listos para empezar, los que comparten otros miembros y
// el plan abierto, día por día. Al leer un capítulo en la Biblia se marca solo; el de la Biblia de papel se marca aquí.
import { useState } from "react";
import { ArrowLeft, BookOpen, CalendarCheck2, CalendarSync, Check, ChevronDown, ChevronRight, Pencil, Plus, RotateCcw, Trash2, UsersRound } from "lucide-react";
import { Cargando, Vacio } from "@/components/admin/campos";
import { useConfirmar } from "@/components/confirmar";
import { bibleBookLabel } from "@shared/bible";
import { addDays } from "@shared/club";
import { GRUPOS_PLANES, PLANES_LISTOS, comienzoAlDia, cuantosCapitulos, minutosAlDia, tramoDelDia, tramoEscrito, verPlan, type CapituloDelPlan, type PlanAbierto, type PlanEnLista, type PlanListo } from "@shared/lectura";
import { enlacePlan, hoyAqui, useCompartidos, useMisPlanes, usePlan, usePlanes, type Abrir } from "./datos";
import { Anillo, ChipDePlan, fechaLarga } from "./planes-piezas";
import { VentanaPlan, type QuePlan } from "./ventana-plan";

type Ir = { alAbrir: (a: Abrir) => void; alIr: (href: string) => void };

export function Planes({ plan, alVolver, ...ir }: Ir & { plan: number | null; alVolver: () => void }) {
  return plan ? <PlanDeCerca key={plan} id={plan} alVolver={alVolver} {...ir} /> : <ListaDePlanes {...ir} />;
}

function ListaDePlanes({ alAbrir, alIr }: Ir) {
  const mios = useMisPlanes(true);
  const { data: compartidos = [] } = useCompartidos();
  const [ventana, setVentana] = useState<QuePlan | null>(null);
  const lista = [...(mios.data ?? [])].sort((a, b) => Number(a.estado === "completo") - Number(b.estado === "completo"));
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="bi-encabeza">
          <h2 className="ig-h2">Mis planes</h2>
          <button type="button" className="ps-suave" onClick={() => setVentana({ tipo: "propio" })} data-testid="plan-crear"><Plus aria-hidden="true" />Crear uno</button>
        </div>
        {mios.isPending ? <Cargando que="tus planes" /> : mios.isError ? <Vacio icono={CalendarCheck2}><b>No se pudieron abrir tus planes</b>{mios.error.message}</Vacio>
          : !lista.length ? <Vacio icono={CalendarCheck2} testId="planes-vacio"><b>Todavía no llevas ninguno</b>Elige uno de abajo: cada capítulo que leas aquí se marca solo.</Vacio>
          : <ul className="pa-lista">{lista.map((p) => <MiPlan key={p.id} p={p} alAbrir={alAbrir} alIr={alIr} />)}</ul>}
      </section>

      {(Object.keys(GRUPOS_PLANES) as PlanListo["grupo"][]).map((g) => (
        <section key={g} className="space-y-3">
          <h2 className="ig-h2">{GRUPOS_PLANES[g]}</h2>
          <ul className="pa-lista">
            {PLANES_LISTOS.filter((p) => p.grupo === g).map((p) => (
              <li key={p.id} className="pa-fila">
                <button type="button" className="bi-listo" onClick={() => setVentana({ tipo: "listo", plan: p })} data-testid={`plan-listo-${p.id}`}>
                  <i aria-hidden="true"><b>{p.dias}</b>días</i>
                  <span><b>{p.titulo}</b><small>{p.detalle}</small><em>{`Unos ${minutosAlDia(cuantosCapitulos(p.libros), p.dias)} minutos al día`}</em></span>
                  <ChevronRight aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {compartidos.length > 0 && (
        <section className="space-y-3">
          <h2 className="ig-h2">De otros miembros</h2>
          <ul className="pa-lista">
            {compartidos.map((p) => (
              <li key={p.id} className="pa-fila">
                <button type="button" className="bi-listo" onClick={() => alIr(enlacePlan(p.id))} data-testid={`plan-compartido-${p.id}`}>
                  <i aria-hidden="true"><b>{p.dias}</b>días</i>
                  <span>
                    <b>{p.titulo}</b>
                    <small><span>De <b translate="no">{p.autor}</b></span></small>
                    <em>{p.siguen === 0 ? `${p.total} capítulos` : p.siguen === 1 ? "1 persona lo hace" : `${p.siguen} personas lo hacen`}</em>
                  </span>
                  <ChevronRight aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {ventana && <VentanaPlan que={ventana} alCerrar={() => setVentana(null)} alListo={(id) => setTimeout(() => alIr(enlacePlan(id)), 80)} />}
    </div>
  );
}

function MiPlan({ p, alAbrir, alIr }: Ir & { p: PlanEnLista }) {
  const toca = p.hoy.find((c) => !c.hecho) ?? p.sigue;
  return (
    <li className="pa-fila bi-plan" data-testid={`mi-plan-${p.id}`}>
      <button type="button" className="bi-plan-abre" onClick={() => alIr(enlacePlan(p.id))}>
        <Anillo v={p} />
        <span>
          <b>{p.titulo}</b>
          <small>{p.estado === "completo" ? `${p.total} capítulos leídos` : p.estado === "por-empezar" ? <span>Empieza el <span>{fechaLarga(p.empieza!)}</span></span> : `Día ${p.dia} de ${p.dias}`}</small>
        </span>
        <ChevronRight aria-hidden="true" />
      </button>
      <div>
        <ChipDePlan v={p} />
        {toca && p.estado !== "por-empezar" && <button type="button" className={p.estado === "listo-hoy" ? "ps-suave" : "ps-boton"} onClick={() => alAbrir({ ...toca, plan: p.id })} data-testid={`mi-plan-leer-${p.id}`}>{p.estado === "listo-hoy" ? `Adelantar ${tramoEscrito([toca])}` : `Leer ${tramoEscrito([toca])}`}</button>}
      </div>
    </li>
  );
}

function PlanDeCerca({ id, alVolver, alAbrir, alIr }: Ir & { id: number; alVolver: () => void }) {
  const { data: p, isPending, error } = usePlan(id);
  return (
    <div className="space-y-4">
      <button type="button" className="bi-atras" onClick={alVolver} data-testid="plan-volver"><ArrowLeft aria-hidden="true" />Los planes</button>
      {isPending ? <Cargando que="el plan" /> : !p ? <Vacio icono={CalendarCheck2}><b>No se pudo abrir el plan</b>{error?.message}</Vacio> : p.mio ? <PlanMio p={p} alAbrir={alAbrir} alVolver={alVolver} /> : <PlanDeOtro p={p} alAbrir={alAbrir} alIr={alIr} />}
    </div>
  );
}

const dias = (p: PlanAbierto, total: number, cuantos: number) =>
  Array.from({ length: cuantos }, (_, i) => ({ dia: i + 1, fecha: p.empieza && addDays(p.empieza, i), caps: p.capitulos.slice(...tramoDelDia(total, cuantos, i + 1)) }));

function PlanMio({ p, alAbrir, alVolver }: { p: PlanAbierto; alAbrir: (a: Abrir) => void; alVolver: () => void }) {
  const { marcar, cambiar, borrar } = usePlanes();
  const { pedir, ventana } = useConfirmar();
  const [cambiando, setCambiando] = useState(false);
  const [todos, setTodos] = useState(false);
  const [abierto, setAbierto] = useState<number | null>(null);
  const hoy = hoyAqui();
  const v = verPlan(p, p.capitulos, hoy);
  const lista = dias(p, v.total, v.dias);
  const cerca = todos || v.dias <= 8 ? lista : lista.slice(Math.max(0, Math.min(v.dia - 3, v.dias - 7)), Math.max(7, v.dia + 4));
  const falta = v.hoy.filter((c) => !c.hecho);
  const poner = (caps: CapituloDelPlan[], hecho: boolean) => marcar.mutate({ id: p.id, ids: caps.map((c) => c.id), hecho });
  const alDia = comienzoAlDia(v.dias, p.capitulos, hoy);
  const Capitulos = ({ caps }: { caps: CapituloDelPlan[] }) => (
    <ul className="bi-caps">
      {caps.map((c) => (
        <li key={c.id} data-hecho={c.hecho || undefined}>
          <button type="button" role="checkbox" aria-checked={c.hecho} disabled={marcar.isPending} onClick={() => poner([c], !c.hecho)} aria-label={`${bibleBookLabel(c.libro)} ${c.capitulo}, leído`} data-testid={`cap-${c.id}`}><Check aria-hidden="true" /></button>
          <button type="button" onClick={() => alAbrir({ libro: c.libro, capitulo: c.capitulo, plan: p.id })}><b>{`${bibleBookLabel(c.libro)} ${c.capitulo}`}</b><ChevronRight aria-hidden="true" /></button>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <section className="pa-cabeza bi-plan-cabeza" data-testid="plan-abierto">
        <Anillo v={v} tam={84} />
        <div>
          <h2>{p.titulo}</h2>
          <p><span>{v.estado === "por-empezar" ? `${v.dias} días` : `Día ${v.dia} de ${v.dias}`}</span><span>{`${v.hechos} de ${v.total} capítulos`}</span></p>
          {v.termina && v.estado !== "completo" && <p><span>{v.estado === "por-empezar" ? "Empieza el " : "Termina el "}<span>{fechaLarga(v.estado === "por-empezar" ? p.empieza! : v.termina)}</span></span></p>}
        </div>
        <ChipDePlan v={v} />
      </section>

      {v.estado === "atrasado" && (
        <section className="ps-tarjeta bi-atraso" data-testid="plan-atraso">
          <p><b>{v.atraso === 1 ? "Quedó 1 capítulo de otros días" : `Quedaron ${v.atraso} capítulos de otros días`}</b><span>Puedes seguir desde ahí sin correr: las fechas se mueven y terminarías el <span>{fechaLarga(addDays(alDia, v.dias - 1))}</span>.</span></p>
          <div>
            <button type="button" className="ps-boton" disabled={cambiar.isPending} onClick={() => cambiar.mutate({ id: p.id, alDia: true })} data-testid="plan-al-dia"><CalendarSync aria-hidden="true" />Ponerme al día</button>
            <button type="button" className="ps-suave" onClick={() => v.sigue && alAbrir({ libro: v.sigue.libro, capitulo: v.sigue.capitulo, plan: p.id })}>{`Leer ${tramoEscrito([v.sigue!])}`}</button>
          </div>
        </section>
      )}

      {v.estado === "completo" ? (
        <section className="ps-tarjeta bi-atraso"><p><b>Terminaste este plan</b><span>{`Leíste los ${v.total} capítulos.`}</span><q>Lámpara es a mis pies tu palabra, Y lumbrera a mi camino. (Salmos 119:105)</q></p></section>
      ) : v.estado !== "por-empezar" && (
        <section className="ps-tarjeta space-y-3" data-testid="plan-hoy">
          <div className="pa-titulo"><i aria-hidden="true"><CalendarCheck2 /></i><h2>{p.empieza ? "Lo de hoy" : "Lo que sigue"}</h2><span>{`${v.hoy.length - falta.length} de ${v.hoy.length}`}</span></div>
          <Capitulos caps={v.hoy} />
          {falta.length > 0 && (
            <div className="bi-botones">
              <button type="button" className="ps-boton" onClick={() => alAbrir({ libro: falta[0].libro, capitulo: falta[0].capitulo, plan: p.id })} data-testid="plan-leer"><BookOpen aria-hidden="true" />{`Leer ${tramoEscrito([falta[0]])}`}</button>
              <button type="button" className="ps-suave" disabled={marcar.isPending} onClick={() => poner(falta, true)} data-testid="plan-ya-lei">Ya lo leí en papel</button>
            </div>
          )}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="ig-h2">Día por día</h2>
        <ul className="pa-lista">
          {cerca.map((d) => {
            const hechos = d.caps.filter((c) => c.hecho).length;
            const esHoy = d.dia === v.dia && v.estado !== "por-empezar" && v.estado !== "completo";
            return (
              <li key={d.dia} className="pa-fila bi-dia" data-abierta={abierto === d.dia || undefined} data-hoy={esHoy || undefined} data-listo={hechos === d.caps.length || undefined}>
                <button type="button" aria-expanded={abierto === d.dia} onClick={() => setAbierto(abierto === d.dia ? null : d.dia)} data-testid={`plan-dia-${d.dia}`}>
                  <i aria-hidden="true">{hechos === d.caps.length ? <Check /> : d.dia}</i>
                  <span><b>{tramoEscrito(d.caps)}</b><small><span>{esHoy && p.empieza ? "Hoy" : `Día ${d.dia}`}</span>{d.fecha && !esHoy && <span>{fechaLarga(d.fecha)}</span>}{hechos > 0 && hechos < d.caps.length && <span>{`${hechos} de ${d.caps.length} leídos`}</span>}</small></span>
                  <ChevronDown className="ps-flecha" aria-hidden="true" />
                </button>
                {abierto === d.dia && (
                  <div>
                    <Capitulos caps={d.caps} />
                    {d.caps.length > 1 && <button type="button" className="ps-suave w-full" disabled={marcar.isPending} onClick={() => poner(d.caps, hechos < d.caps.length)}>{hechos < d.caps.length ? "Marcar todo el día como leído" : "Quitar lo marcado"}</button>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {cerca.length < v.dias && <button type="button" className="ps-suave w-full" onClick={() => setTodos(true)} data-testid="plan-ver-dias">{`Ver los ${v.dias} días`}</button>}
      </section>

      <div className="ps-acciones">
        <button type="button" className="ps-accion" onClick={() => setCambiando(true)} data-testid="plan-cambiar"><Pencil aria-hidden="true" />Cambiar</button>
        <button type="button" className="ps-accion" disabled={!v.hechos} onClick={() => pedir({ titulo: "¿Empezar de nuevo?", detalle: `«${p.titulo}» queda sin capítulos leídos${p.empieza ? " y empieza hoy" : ""}. Tu racha y lo que leíste en la Biblia no cambian.`, boton: "Empezar de nuevo", accion: () => cambiar.mutate({ id: p.id, deNuevo: true }) })} data-testid="plan-de-nuevo"><RotateCcw aria-hidden="true" />De nuevo</button>
        <button type="button" className="ps-accion" data-tono="borrar" onClick={() => pedir({ titulo: "¿Borrar el plan?", detalle: `Se borra «${p.titulo}» con lo que llevas marcado. No se puede deshacer.`, boton: "Borrar", accion: () => borrar.mutate(p.id, { onSuccess: alVolver }) })} data-testid="plan-borrar"><Trash2 aria-hidden="true" />Borrar</button>
      </div>
      {cambiando && <VentanaPlan que={{ tipo: "cambiar", plan: p }} alCerrar={() => setCambiando(false)} />}
      {ventana}
    </>
  );
}

function PlanDeOtro({ p, alAbrir, alIr }: Ir & { p: PlanAbierto }) {
  const [hacerlo, setHacerlo] = useState(false);
  const [todos, setTodos] = useState(false);
  const v = verPlan(p, p.capitulos, hoyAqui());
  const lista = dias(p, v.total, v.dias);
  return (
    <>
      <section className="pa-cabeza bi-plan-cabeza" data-testid="plan-abierto">
        <i aria-hidden="true"><UsersRound /></i>
        <div><h2>{p.titulo}</h2><p><span>De <span translate="no">{p.autor}</span></span></p><p><span>{`${v.dias} días`}</span><span>{`${v.total} capítulos`}</span><span>{`Unos ${minutosAlDia(v.total, v.dias)} minutos al día`}</span></p></div>
      </section>
      <button type="button" className="ps-boton h-12! w-full text-[16px]!" onClick={() => setHacerlo(true)} data-testid="plan-hacer">Hacer este plan</button>
      <ul className="pa-lista">
        {(todos ? lista : lista.slice(0, 7)).map((d) => (
          <li key={d.dia} className="pa-fila bi-dia"><button type="button" onClick={() => alAbrir({ libro: d.caps[0].libro, capitulo: d.caps[0].capitulo })}><i aria-hidden="true">{d.dia}</i><span><b>{tramoEscrito(d.caps)}</b><small><span>{`Día ${d.dia}`}</span></small></span><ChevronRight className="ps-flecha" aria-hidden="true" /></button></li>
        ))}
      </ul>
      {!todos && lista.length > 7 && <button type="button" className="ps-suave w-full" onClick={() => setTodos(true)}>{`Ver los ${v.dias} días`}</button>}
      {hacerlo && <VentanaPlan que={{ tipo: "copia", plan: { ...v, id: p.id, titulo: p.titulo, empieza: null, publico: true, libros: [], autor: p.autor, siguen: 0 } }} alCerrar={() => setHacerlo(false)} alListo={(id) => setTimeout(() => alIr(enlacePlan(id)), 80)} />}
    </>
  );
}
