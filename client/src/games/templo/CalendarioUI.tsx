/**
 * «El calendario de Jerusalén» (shared/anio.ts): hoy (la fecha hebrea real y la civil), la estación del año con lo que
 * cambia en el huerto, en el mercado y en el cielo, los eventos de hoy (con su hora especial), lo que viene con su
 * fecha y la rueda de las seis estaciones de la tierra de Israel. Todo se calcula con el calendario real.
 */
import { useEffect, useState } from "react";
import { ESTACIONES, VERSO_DEL_ANIO, bonoDelMomento, diaEnJerusalen, mananaEnJerusalen, proximosEventos, type DiaJerusalen, type EventoProximo } from "@shared/anio";
import { ARTICULOS, enTemporada } from "@shared/mercado";
import { MESES } from "@shared/calendario";
import { gameStore } from "./store";
import { Card, VerseBox } from "./ui";
import { Ico } from "./iconos";

const BIEN: Record<string, string> = { harina: "la harina", aceite: "el aceite", corderos: "los corderos" };
const SEMILLA: Record<string, string> = { trigo: "el trigo", cebada: "la cebada", olivo: "los olivos" };
const nombreMes = (n: number) => (n === 13 ? "Adar segundo" : MESES[n - 1]?.nombre ?? "");

function cuando(p: EventoProximo): string {
  return p.enDias === 1 ? "mañana mismo" : `en ${p.enDias} días`;
}

export function CalendarioView() {
  const [d, setD] = useState<DiaJerusalen>(() => diaEnJerusalen());
  const [vienen, setVienen] = useState<EventoProximo[]>(() => proximosEventos(Date.now(), 8));
  useEffect(() => {
    // si la ventana queda abierta al cambiar el día (o la hora especial), se pone al día
    const id = window.setInterval(() => {
      setD(diaEnJerusalen());
      setVienen(proximosEventos(Date.now(), 8));
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);
  const b = bonoDelMomento(Date.now(), d);
  const e = d.estacion;
  // el pronóstico (la lluvia de mañana ya está decidida) y la ropa que solo se vende en este tiempo
  const manana = mananaEnJerusalen(d);
  const ropaHoy = ARTICULOS.filter((a) => a.deTemporada && enTemporada(a, d));
  const sube = Object.entries(e.precios).filter(([, f]) => (f ?? 1) > 1).map(([k]) => BIEN[k]);
  const baja = Object.entries(e.precios).filter(([, f]) => (f ?? 1) < 1).map(([k]) => BIEN[k]);
  return (
    <Card arte="calendario" title="El calendario de Jerusalén" onClose={() => gameStore.close()} wide testid="calendario">
      <div className="space-y-3 p-4 text-sm">
        <section className="tpl-cielo" data-testid="calendario-hoy">
          <p className="text-[13px] font-bold text-amber-300">Hoy en Jerusalén</p>
          <p className="mt-0.5 font-serif text-2xl font-black text-amber-100">{d.hebreo.texto}</p>
          <p className="text-xs text-white/75">
            {d.civilTexto} · año {d.hebreo.anio} del calendario hebreo
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <p className="tpl-tiempo">
              <Ico e={e.icono ?? ""} />
              <b>{e.nombre}</b>
            </p>
            <p className="tpl-tiempo">
              <Ico e={d.llueve ? "🌧️" : "☀️"} />
              <b>{d.llueve ? "Hoy llueve" : "Hoy no llueve"}</b>
            </p>
            <p className="tpl-tiempo" data-testid="calendario-manana">
              <Ico e={manana.llueve ? "🌧️" : "☀️"} />
              <b>{manana.llueve ? "Mañana llueve" : "Mañana no llueve"}</b>
            </p>
          </div>
          <p className="mt-3 text-[14px] leading-snug text-white/90">{e.texto}</p>
        </section>

        <section className="grid gap-2 sm:grid-cols-3" data-testid="calendario-efectos">
          <div className="tpl-carta p-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500"><Ico e="🌱" /> En tu huerto</p>
            <p className="mt-0.5 leading-snug">
              {e.cultivo ? <>Crece más rápido {SEMILLA[e.cultivo]} (un cuarto menos de espera).</> : e.lento > 1 ? <>Con el frío, todo tarda un poco más.</> : <>Todo crece a su ritmo.</>}
              {d.llueve ? " Hoy llueve: lo que siembres hoy queda regado." : manana.llueve ? " Mañana llueve: lo que siembres mañana quedará regado." : e.lluvia === 0 ? " No llueve: hay que regar." : ""}
            </p>
          </div>
          <div className="tpl-carta p-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500"><Ico e="⚖️" /> En el mercado</p>
            <p className="mt-0.5 leading-snug">
              {sube.length ? <>Los mercaderes buscan más {sube.join(" y ")}. </> : null}
              {baja.length ? <>Hay abundancia de {baja.join(" y ")}: la buscan menos.</> : null}
              {!sube.length && !baja.length ? "Los mercaderes buscan de todo por igual." : null}
              {ropaHoy.length ? <span className="mt-1 block font-semibold text-purple-700 dark:text-purple-300" data-testid="calendario-ropa">Solo en este tiempo, en el puesto de ropa: {ropaHoy.map((a) => <span key={a.id} className="mr-2 inline-block"><Ico e={a.icono} /> <span>{a.nombre}</span></span>)}</span> : null}
            </p>
          </div>
          <div className="tpl-carta p-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500"><Ico e="🔥" /> En el templo</p>
            <p className="mt-0.5 leading-snug">
              {b.merito > 1 ? <>El servicio vale ×{b.merito.toLocaleString("es-419")}{b.hora ? ` (${b.hora})` : ""}.</> : <>Un día de servicio normal.</>}
              {b.gozo > 1 ? <> Los encargos dan ×{b.gozo.toLocaleString("es-419")} de gozo.</> : null}
            </p>
          </div>
        </section>

        {d.eventos.length > 0 && (
          <section className="space-y-2" data-testid="calendario-eventos">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Hoy se celebra</p>
            {d.eventos.map((a) => (
              <div key={a.evento.id} className="tpl-carta tpl-oro space-y-1.5 p-3">
                <p className="font-bold">
                  <Ico e={a.evento.icono ?? ""} /> {a.evento.nombre}
                  {a.de > 1 ? <span className="ml-1 text-xs font-semibold text-stone-500">· día {a.dia} de {a.de}</span> : null}
                </p>
                <p className="leading-snug">{a.evento.efecto}</p>
                <VerseBox text={a.evento.verso.text} refName={a.evento.verso.ref} />
                <p className="text-xs italic text-stone-600 dark:text-stone-300">{a.evento.hoy}</p>
              </div>
            ))}
          </section>
        )}

        <section className="space-y-1.5" data-testid="calendario-vienen">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Lo que viene</p>
          <ul className="tpl-lista">
            {vienen.map((p) => (
              <li key={`${p.evento.id}-${p.iso}`} className="flex items-center gap-2 px-3 py-2">
                <span className="w-6 shrink-0 text-center text-lg"><Ico e={p.evento.icono ?? ""} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{p.evento.nombre}</span>
                  <span className="block text-[11px] text-stone-500">{p.texto}</span>
                </span>
                <span className="tpl-ficha shrink-0 px-2.5 py-1 text-[12.5px] font-bold">{cuando(p)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-1.5" data-testid="calendario-estaciones">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Las estaciones del año</p>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {ESTACIONES.map((x) => (
              <div key={x.id} className={`tpl-carta p-2.5 text-xs ${x.id === e.id ? "tpl-oro tpl-elegida" : ""}`} aria-current={x.id === e.id ? "date" : undefined}>
                <p className="font-bold">
                  <Ico e={x.icono ?? ""} /> {x.nombre}
                </p>
                <p className="text-[11px] text-stone-500">{x.meses.filter((m) => m !== 13).map(nombreMes).join(", ")}</p>
              </div>
            ))}
          </div>
          <VerseBox text={VERSO_DEL_ANIO.text} refName={VERSO_DEL_ANIO.ref} />
        </section>
      </div>
    </Card>
  );
}

/** La estación en el huerto (MercadoUI): qué crece más rápido y si hoy la lluvia riega lo que se siembra. */
export function EstacionDelHuerto() {
  const d = diaEnJerusalen();
  const e = d.estacion;
  const sem = e.cultivo ? SEMILLA[e.cultivo] : null;
  return (
    <button
      type="button"
      className="w-full rounded-lg bg-sky-50 px-2 py-1.5 text-left text-[11px] leading-snug text-sky-900 dark:bg-sky-950/30 dark:text-sky-200"
      onClick={() => gameStore.push({ kind: "calendario" })}
      data-testid="huerto-estacion"
    >
      {d.llueve ? <Ico e="🌧️" /> : <Ico e={e.icono ?? ""} />} <b>{e.nombre}</b>: {sem ? `crece más rápido ${sem} (un cuarto menos de espera)` : e.lento > 1 ? "con el frío, todo tarda un poco más" : "todo crece a su ritmo"}.
      {d.llueve ? " Hoy llueve: lo que siembres hoy queda regado." : e.lluvia === 0 ? " En esta estación no llueve: riega tu huerto." : ""} <span className="font-bold underline">Ver el calendario</span>
    </button>
  );
}
