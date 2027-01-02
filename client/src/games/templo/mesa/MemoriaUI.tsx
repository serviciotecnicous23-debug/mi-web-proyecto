/**
 * La memoria bíblica en la pantalla (shared/mesa/memoria.ts): las cartas boca abajo que se dan vuelta en 3D, un visor
 * que muestra en grande las dos que están abiertas (para leer el versículo), las parejas que se lleva cada uno con su
 * color, y el reloj y los intentos cuando se juega solo.
 */
import { useEffect, useLayoutEffect, useState } from "react";
import { memoriaSonido } from "../../mesa3d/memoria-sonido";
import { MEMORIA, PAREJAS, type JugadaMemoria, type MemoriaVista } from "@shared/mesa/memoria";
import { DorsoCarta } from "./Carta";
import { Figura } from "./pintado";
import { mesaSonido } from "./mesa-sonido";
import { TECLAS_FINAL } from "./contando";
import { Asiento, AvisoMesa, BotonSonido, Confeti, RelojAnillo, colorDe, quedaMs, useAhora, useAvisoCorto, useEventosNuevos, useMusicaDeJuego, useGolpeFinal, type PropsMesa } from "./vida";
import { Ico } from "../iconos";

type Cara = { par: number; cara: "figura" | "verso" };

function CaraMemoria({ c, grande }: { c: Cara; grande?: boolean }) {
  const p = PAREJAS[c.par];
  if (!p) return null;
  if (c.cara === "figura") {
    return (
      <div className="flex h-full w-full flex-col overflow-hidden rounded-[10px] border-2 border-[#8a54b8] bg-[#fbf3df]">
        <div className="relative m-[6%] mb-0 flex-1 overflow-hidden rounded-md border border-[#8a54b8]/40">
          <Figura id={p.figura} className="absolute inset-0 h-full w-full" />
        </div>
        <p className={`truncate px-1 py-[4%] text-center font-serif font-black uppercase leading-tight text-[#3a2616] ${grande ? "text-base" : "text-[8.5px] sm:text-[10px]"}`}>{p.nombre}</p>
      </div>
    );
  }
  return (
    <div className="mesa-papel flex h-full w-full flex-col justify-center overflow-hidden rounded-[10px] border-2 border-[#b8862a] p-[7%] text-center">
      <p className={`font-serif italic leading-snug text-stone-800 ${grande ? (p.verso.text.length > 110 ? "text-[11px]" : p.verso.text.length > 70 ? "text-[12.5px]" : "text-[14px]") : "line-clamp-5 text-[7px] sm:text-[8.5px]"}`}>«{p.verso.text}»</p>
      <p className={`mt-1 font-bold text-amber-900 ${grande ? "text-xs" : "text-[7px] sm:text-[8px]"}`}>{p.verso.ref}</p>
    </div>
  );
}

const TECLAS_PLANA = [0, 1]
  .map((k) => {
    const l = k ? 1 : -1;
    return `@keyframes memoria-plana-${k}{0%{transform:scale(.2)}14%{transform:scale(1.06)}22%,58%{transform:none}65%{transform:translateX(${l * 14}%) rotate(${l * 6}deg)}72%,80%{transform:translateX(${-l * 22}%) rotate(${-l * 3}deg) scale(1.06);opacity:1}100%{transform:translate(${-l * 30}%,-42vh) scale(.15);opacity:.2}}`;
  })
  .join("") + "@media (prefers-reduced-motion:reduce){[style*=memoria-plana]{animation:none!important}}";

const reloj = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export function MemoriaUI({ vista: v, nombres, bots, jugar, recibidaEn, contar }: PropsMesa<MemoriaVista, JugadaMemoria>) {
  useMusicaDeJuego("memoria");
  const ahora = useAhora(250);
  const [aviso, setAviso] = useAvisoCorto();
  const [confeti, setConfeti] = useState(0);
  // la versión sencilla: la pareja en grande, chocan y se van arriba; al final, las cartas brincan antes del resultado
  const [muestra, setMuestra] = useState<{ a: number; par: number; n: number } | null>(null);
  // el tablero final de la ciudad (`contar`) enseña la última pareja; una partida que se abre ya terminada, no
  const fin = v.fase === "fin", [visto, setVisto] = useState(fin && !contar), contando = fin && !visto;
  useLayoutEffect(() => {
    const e = fin && contar ? [...v.eventos].reverse().find((x) => x.t === "pareja") : undefined;
    if (e?.t === "pareja") setMuestra({ a: e.a, par: e.par, n: e.n });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!fin) return setVisto(false);
    if (visto) return;
    const t = setTimeout(() => setVisto(true), matchMedia("(prefers-reduced-motion: reduce)").matches ? 900 : 4200);
    return () => clearTimeout(t);
  }, [fin, visto]);
  useEffect(() => {
    if (!muestra) return;
    const t = [setTimeout(() => memoriaSonido.junta(), 1500), setTimeout(() => (memoriaSonido.llega(), setMuestra(null)), 2300)];
    return () => t.forEach(clearTimeout);
  }, [muestra]);
  const [ocupado, setOcupado] = useState(false);
  const yo = v.yo;
  const solo = nombres.length === 1;
  const miTurno = yo != null && v.turno === yo && v.fase === "jugando";
  const abiertas = v.cartas.map((c, i) => ({ c, i })).filter((x) => x.c.estado === "abierta");

  useEventosNuevos(v.eventos, (e) => {
    if (e.t === "voltea") mesaSonido.carta();
    else if (e.t === "pareja") {
      memoriaSonido.pareja();
      setMuestra({ a: e.a, par: e.par, n: e.n });
    } else if (e.t === "tapa") mesaSonido.salto(-4);
    else if (e.t === "turno" && e.a === yo && !solo) mesaSonido.turno();
    else if (e.t === "fin") {
      setConfeti((x) => x + 1);
      mesaSonido.fiesta();
    }
  });

  async function voltear(i: number) {
    setMuestra(null); // un toque corta lo que se está viendo
    if (!miTurno || ocupado || v.cartas[i].estado !== "oculta" || abiertas.length >= 2) return;
    setOcupado(true);
    const r = await jugar({ t: "voltear", c: i });
    setOcupado(false);
    if (!r.ok && r.message) setAviso(r.message);
  }

  useGolpeFinal(fin && !contando, yo != null && (v.puntos[yo] ?? 0) >= Math.max(...v.puntos), yo != null && !contar);
  const restante = quedaMs(v.restanteMs, recibidaEn, ahora);
  const jugado = v.fase === "jugando" ? v.jugadoMs + (ahora - recibidaEn) : v.jugadoMs;
  const total = v.cartas.length / 2;
  const tomadas = v.puntos.reduce((s, x) => s + x, 0);

  return (
    <div className="mesa-raiz space-y-3" data-testid="mesa-memoria">
      <Confeti disparo={confeti} />
      {contando && <span hidden data-contando />}
      {muestra && (
        <div key={muestra.n} className="pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-black/70" role="status" data-testid="memoria-letrero">
          <p className="rounded-2xl bg-stone-950 px-6 py-2 text-center text-white" style={{ animation: "mesa-aparece .3s ease-out" }}>
            <b className="block font-serif text-2xl italic text-amber-200">¡Pareja!</b>
            <small className="text-sm font-bold">{!solo && `${(nombres[muestra.a] ?? "").replace(/\s*🤖\s*$/u, "")} · `}<span>{PAREJAS[muestra.par]?.nombre}</span></small>
          </p>
          <div className="flex" aria-hidden="true">
          {(["figura", "verso"] as const).map((cara, k) => (
            <div key={cara} className="mx-[5px] h-[12rem] w-[9rem] shadow-2xl" style={{ animation: `memoria-plana-${k} 2.3s both` }}>
              <CaraMemoria c={{ par: muestra.par, cara }} grande />
            </div>
          ))}
          </div>
        </div>
      )}
      {/* los jugadores: en el teléfono, en una sola fila que se desliza de lado (así la mesa queda a la vista) */}
      <div className="flex items-center gap-1.5">
        <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5 *:shrink-0 max-md:flex-nowrap md:flex-wrap" style={{ scrollbarWidth: "none" }}>
        {nombres.map((n, a) => (
          <Asiento key={a} a={a} nombre={n} bot={bots[a]} yo={a === yo} activo={!solo && a === v.turno && v.fase === "jugando"} extra={`${(v.puntos[a] ?? 0) - (muestra?.a === a ? 1 : 0)} ${(v.puntos[a] ?? 0) - (muestra?.a === a ? 1 : 0) === 1 ? "pareja" : "parejas"}`} tam={28} />
        ))}
        </div>
        <span className="ml-auto shrink-0 flex items-center gap-2">
          {solo ? (
            <span className="rounded-full bg-white/85 px-3 py-1 text-[13px] font-black tabular-nums text-stone-800 shadow" data-testid="memoria-reloj">
              <Ico e="⏱" /> {reloj(jugado)} · {v.intentos[0] === 1 ? "1 intento" : `${v.intentos[0] ?? 0} intentos`}
            </span>
          ) : (
            v.fase !== "fin" && <RelojAnillo ms={restante} total={v.fase === "preparar" ? MEMORIA.prepararMs : v.turnoMs} tam={32} />
          )}
          <BotonSonido />
        </span>
      </div>

      {/* el visor: las dos abiertas en grande */}
      <section className="mesa-pano flex min-h-[11.5rem] items-center justify-center gap-3 rounded-3xl p-3 sm:min-h-[13rem]" aria-live="polite" aria-label="Las cartas abiertas">
        {abiertas.length ? (
          abiertas.map(({ c, i }) =>
            c.estado === "abierta" ? (
              <div key={i} className="mesa-pop h-[10.5rem] w-[7.8rem] shadow-xl sm:h-[12rem] sm:w-[9.4rem]">
                <CaraMemoria c={c} grande />
              </div>
            ) : null,
          )
        ) : (
          <div className="flex flex-col items-center gap-2.5">
            {/* los dos lugares donde se abren las cartas, marcados en el paño (así el visor no queda vacío) */}
            <div className="flex gap-3" aria-hidden="true">
              {[0, 1].map((k) => (
                <span key={k} className="flex h-[6.2rem] w-[4.6rem] items-center justify-center rounded-xl border-2 border-dashed border-emerald-100/30 bg-emerald-950/25 shadow-inner sm:h-[7.2rem] sm:w-[5.4rem]">
                  <span className="text-[1.6rem] font-black text-emerald-100/25">?</span>
                </span>
              ))}
            </div>
            <p className="max-w-xs text-center text-[13px] font-semibold text-emerald-50/90">
              {v.fase === "preparar"
                ? "Revolviendo las cartas…"
                : v.fase === "fin"
                  ? "¡Se encontraron todas las parejas!"
                  : miTurno
                    ? "Da vuelta dos cartas: un personaje y su versículo."
                    : `Juega ${(nombres[v.turno] ?? "").replace(/\s*🤖\s*$/u, "")}…`}{" "}
              <span className="block text-[12px] opacity-80">
                {tomadas} de {total} parejas
              </span>
            </p>
          </div>
        )}
      </section>

      <section className="mx-auto grid max-w-[42rem] gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${v.columnas}, minmax(0, 1fr))` }} aria-label="La mesa de las cartas">
        {v.cartas.map((c, i) => {
          const abierta = c.estado !== "oculta";
          const de = c.estado === "tomada" ? c.de : null;
          return (
            <button
              key={i}
              type="button"
              onClick={() => void voltear(i)}
              disabled={!miTurno || c.estado !== "oculta"}
              aria-label={c.estado === "oculta" ? `Carta ${i + 1}, boca abajo` : `${PAREJAS[c.par]?.nombre ?? ""} (${c.cara === "figura" ? "personaje" : "versículo"})`}
              className={`mesa-voltea relative aspect-[3/4] w-full transition ${c.estado === "tomada" ? "opacity-75" : ""} ${miTurno && c.estado === "oculta" ? "hover:-translate-y-0.5" : ""}`}
              data-testid={`memoria-carta-${i}`}
              style={contando && !muestra ? { animation: `mesa-brinca .7s ${(i % v.columnas) * 90 + Math.floor(i / v.columnas) * 60}ms 2` } : undefined}
            >
              <span className={`mesa-voltea-dentro ${abierta ? "abierta" : ""}`}>
                <span className="mesa-voltea-cara">
                  <DorsoCarta />
                </span>
                <span className="mesa-voltea-cara frente">{c.estado !== "oculta" && <CaraMemoria c={c} />}</span>
              </span>
              {de != null && <span className="pointer-events-none absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-white shadow" style={{ background: colorDe(de) }} aria-hidden="true" />}
            </button>
          );
        })}
      </section>
      <AvisoMesa texto={aviso} />
      <style>{TECLAS_PLANA + TECLAS_FINAL}</style>
    </div>
  );
}
