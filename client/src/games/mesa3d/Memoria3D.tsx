/**
 * La memoria bíblica en 3D (shared/mesa/memoria.ts): se toca una carta y se voltea en la mesa; abajo se ven en grande las dos
 * que están abiertas, para leer el versículo con calma.
 */
import { useEffect, useRef, useState } from "react";
import { MEMORIA, PAREJAS, type JugadaMemoria, type MemoriaVista } from "@shared/mesa/memoria";
import { pintada } from "../templo/mesa/pintado";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { AvisoMesa, Confeti, RelojAnillo, Sello, colorDe, quedaMs, useAhora, useAvisoCorto, useEventosNuevos, useGolpeFinal, useMusicaDeJuego, type PropsMesa } from "../templo/mesa/vida";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import { Gente, Nombre } from "./comun3d";
import { MesaMemoria } from "./memoria-mesa";

/** Una de las dos cartas abiertas, en grande. */
function Abierta({ par, cara }: { par: number; cara: "figura" | "verso" }) {
  const p = PAREJAS[par];
  if (!p) return null;
  if (cara === "figura")
    return (
      <figure className="m3-abierta" data-figura>
        <img src={pintada(`lo-${p.figura}`)} alt="" draggable={false} />
        <figcaption>{p.nombre}</figcaption>
      </figure>
    );
  return (
    <blockquote className="m3-abierta" data-largo={p.verso.text.length > 105 ? 2 : p.verso.text.length > 68 ? 1 : 0}>
      <p>«{p.verso.text}»</p>
      <cite>{p.verso.ref}</cite>
    </blockquote>
  );
}

const reloj = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 60), String(s % 60).padStart(2, "0")].join(":");
};

export function Memoria3D({ vista: v, nombres, bots, jugar, recibidaEn }: PropsMesa<MemoriaVista, JugadaMemoria>) {
  useMusicaDeJuego("memoria");
  const ahora = useAhora(250);
  const [mesa, setMesa] = useState<MesaMemoria | null>(null);
  const [lista, setLista] = useState(false);
  const [aviso, setAviso] = useAvisoCorto();
  const [sello, setSello] = useState<{ n: number; texto: string; sub?: string; color?: string } | null>(null);
  const [confeti, setConfeti] = useState(0);
  const mandando = useRef(false);
  const solo = nombres.length === 1, yo = v.yo;
  const abiertas = v.cartas.flatMap((c, i) => (c.estado === "abierta" ? [{ c, i }] : []));
  const miTurno = yo != null && v.turno === yo && v.fase === "jugando";
  const puedo = miTurno && abiertas.length < 2 ? v.cartas.flatMap((c, i) => (c.estado === "oculta" ? [i] : [])) : [];

  useEffect(() => {
    if (mesa) void mesa.m.listas().then(() => setLista(true));
  }, [mesa]);
  useEffect(() => mesa?.pon(v), [mesa, v]);
  useEventosNuevos(v.eventos, (e) => {
    if (e.t === "voltea") mesaSonido.carta();
    else if (e.t === "pareja") {
      mesaSonido.bien();
      mesa?.brilla(e.c);
      if (!solo) setSello({ n: e.n, texto: "¡Pareja!", sub: [nombres[e.a], PAREJAS[e.par]?.nombre ?? ""].join(" · "), color: colorDe(e.a) });
    } else if (e.t === "tapa") mesaSonido.salto(-4);
    else if (e.t === "turno" && e.a === yo && !solo) mesaSonido.turno();
    else if (e.t === "fin") {
      setConfeti((x) => x + 1);
      mesaSonido.fiesta();
    }
  });
  async function voltear(i: number) {
    if (mandando.current || !puedo.includes(i)) return;
    mandando.current = true;
    const r = await jugar({ t: "voltear", c: i });
    mandando.current = false;
    if (!r.ok && r.message) setAviso(r.message);
  }
  if (mesa) {
    mesa.usa(puedo);
    mesa.sirve = (i) => puedo.includes(i);
    mesa.alTocar = (i) => void voltear(i);
  }
  useGolpeFinal(v.fase === "fin", yo != null && (v.puntos[yo] ?? 0) >= Math.max(...v.puntos), yo != null);

  const asientos = nombres.map((nombre, n) => ({ n, nombre, bot: bots[n] }) as never);
  const jugado = v.fase === "jugando" ? v.jugadoMs + (ahora - recibidaEn) : v.jugadoMs;
  const tomadas = v.puntos.reduce((s, x) => s + x, 0);
  return (
    <Lienzo<MesaMemoria>
      juego="memoria"
      aire={AIRES.jardin}
      crea={(e) => new MesaMemoria(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={
        solo ? (
          <div className="m3-fila" data-orilla="arriba">
            <span className="m3-pista m3-tiempo" data-testid="memoria-reloj"><b>{reloj(jugado)}</b> {v.intentos[0] ?? 0} {v.intentos[0] === 1 ? "intento" : "intentos"}</span>
          </div>
        ) : (
          <Gente asientos={asientos} juegan={v.fase === "jugando" ? [v.turno] : []} color={colorDe} detalle={(a) => <>{v.puntos[a] ?? 0} {v.puntos[a] === 1 ? "pareja" : "parejas"}</>} />
        )
      }
      abajo={
        <section className="m3-visor" data-orilla="abajo" aria-live="polite" aria-label="Las cartas abiertas">
          {!solo && v.fase !== "fin" && <span className="m3-anillo"><RelojAnillo ms={quedaMs(v.restanteMs, recibidaEn, ahora)} total={v.fase === "preparar" ? MEMORIA.prepararMs : v.turnoMs} tam={36} /></span>}
          {abiertas.length ? (
            <>
              {abiertas.map(({ c, i }) => c.estado === "abierta" && <Abierta key={i} par={c.par} cara={c.cara} />)}
              {abiertas.length === 1 && <span className="m3-falta" aria-hidden="true">?</span>}
            </>
          ) : (
            <p>
              <b>
                {v.fase === "preparar" ? "Revolviendo las cartas…" : v.fase === "fin" ? "¡Se encontraron todas las parejas!" : miTurno ? "Da vuelta dos cartas: un personaje y su versículo." : <>Juega <Nombre de={nombres[v.turno] ?? ""} /></>}
              </b>
              <small>{tomadas} de {v.cartas.length / 2} parejas</small>
            </p>
          )}
        </section>
      }
    >
      <Confeti disparo={confeti} />
      {sello && <Sello llave={sello.n} texto={sello.texto} sub={sello.sub} color={sello.color} />}
      <AvisoMesa texto={aviso} />
      <div className="m3-teclas" role="group" aria-label="La mesa de las cartas">
        {v.cartas.map((c, i) => (
          <button key={i} type="button" disabled={!puedo.includes(i)} onClick={() => void voltear(i)} data-testid={`memoria-carta-${i}`} aria-label={c.estado === "oculta" ? `Carta ${i + 1}, boca abajo` : `${PAREJAS[c.par]?.nombre ?? ""} (${c.cara === "figura" ? "personaje" : "versículo"})`}>
            {i + 1}
          </button>
        ))}
      </div>
    </Lienzo>
  );
}
