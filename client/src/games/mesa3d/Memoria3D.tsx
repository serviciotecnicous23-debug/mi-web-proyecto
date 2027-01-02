/**
 * La memoria bíblica en 3D (shared/mesa/memoria.ts): se toca una carta y se voltea en la mesa; abajo se ven en grande las dos
 * que están abiertas, para leer el versículo con calma.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MEMORIA, PAREJAS, type JugadaMemoria, type MemoriaVista } from "@shared/mesa/memoria";
import { pintada } from "../templo/mesa/pintado";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { AvisoMesa, RelojAnillo, Sello, colorDe, quedaMs, useAhora, useAvisoCorto, useEventosNuevos, useGolpeFinal, useMusicaDeJuego, type PropsMesa } from "../templo/mesa/vida";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import { Gente, Nombre } from "./comun3d";
import { MesaMemoria, type Muestra } from "./memoria-mesa";
import { Cascada, type CartaCae } from "./memoria-cascada";
import { memoriaSonido } from "./memoria-sonido";
import "./memoria.css";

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

export function Memoria3D({ vista: v, nombres, bots, jugar, recibidaEn, contar }: PropsMesa<MemoriaVista, JugadaMemoria>) {
  useMusicaDeJuego("memoria");
  const ahora = useAhora(250);
  const [mesa, setMesa] = useState<MesaMemoria | null>(null);
  const [lista, setLista] = useState(false);
  const [aviso, setAviso] = useAvisoCorto();
  const [sello, setSello] = useState<{ n: number; texto: string; sub?: string; color?: string } | null>(null);
  // la pareja que se está viendo: su letrero, la cuenta que todavía no ha llegado y, al final, la cascada
  const [letrero, setLetrero] = useState<Extract<Muestra, { que: "muestra" }> | null>(null);
  const [debe, setDebe] = useState<number | null>(null);
  const [llego, setLlego] = useState<{ a: number; n: number } | null>(null);
  const [cascada, setCascada] = useState(false);
  // una partida que se abre ya terminada no cuenta nada, salvo en el tablero final de la ciudad (`contar`)
  const fin = v.fase === "fin", [visto, setVisto] = useState(fin && !contar), contando = fin && !visto;
  useEffect(() => {
    if (fin) return;
    setVisto(false);
    setCascada(false);
  }, [fin]);
  const mandando = useRef(false);
  const solo = nombres.length === 1, yo = v.yo;
  const abiertas = v.cartas.flatMap((c, i) => (c.estado === "abierta" ? [{ c, i }] : []));
  const miTurno = yo != null && v.turno === yo && v.fase === "jugando";
  const puedo = miTurno && abiertas.length < 2 ? v.cartas.flatMap((c, i) => (c.estado === "oculta" ? [i] : [])) : [];

  useEffect(() => {
    if (mesa) void mesa.m.listas().then(() => setLista(true));
  }, [mesa]);
  /** Ya se mostró la última pareja: viene la cascada (con «reducir movimiento», solo un momento para mirar). */
  function final() {
    if (mesa?.e.quieto) return void setTimeout(() => setVisto(true), 900);
    mesaSonido.fiesta();
    setCascada(true);
  }
  if (mesa) {
    mesa.meta = (a) => {
      const raiz = mesa.e.lienzo.parentElement, x = raiz?.querySelector(`[data-testid=mesa-asiento-${a}]`)?.getBoundingClientRect(), r = raiz?.getBoundingClientRect();
      return x && r ? { x: x.left + x.width / 2 - r.left, y: x.top + x.height / 2 - r.top } : null;
    };
    mesa.alShow = (m) => {
      if (m.que === "muestra") setLetrero(m);
      else if (m.que === "vuela") setLetrero(null);
      else if (m.que === "llega") {
        setDebe(null);
        setLetrero(null);
        setLlego((x) => ({ a: m.a, n: (x?.n ?? 0) + 1 }));
      } else if (m.que === "fin") {
        setLetrero(null);
        setDebe(null);
        if (v.fase === "fin" && !visto) final();
      }
    };
  }
  useLayoutEffect(() => {
    // en la ciudad, la mesa del final espera a estar puesta para enseñar la última pareja
    if (!mesa || (contar && !lista)) return;
    const de = mesa.pon(v, contar);
    if (de !== null) setDebe(de);
    else if (contando && !cascada && !mesa.viendo) final();
  }, [mesa, v, lista]); // eslint-disable-line react-hooks/exhaustive-deps
  // si algo no se pudo ver (la pestaña escondida), el resultado sale igual
  useEffect(() => {
    if (!contando) return;
    const t = setTimeout(() => setVisto(true), 14_000);
    return () => clearTimeout(t);
  }, [contando]);
  useEffect(() => {
    if (!llego) return;
    const x = mesa?.e.lienzo.parentElement?.querySelector(`[data-testid=mesa-asiento-${llego.a}]`);
    x?.classList.add("mem-llega");
    const t = setTimeout(() => x?.classList.remove("mem-llega"), 600);
    return () => (clearTimeout(t), x?.classList.remove("mem-llega"));
  }, [llego]); // eslint-disable-line react-hooks/exhaustive-deps
  /** Las cartas de la cascada salen del letrero de quien las ganó. */
  function caen(): CartaCae[] {
    const top = Math.max(...v.puntos);
    return v.cartas.flatMap((c) => {
      if (c.estado !== "tomada" || !mesa) return [];
      const a = c.de ?? 0, p = mesa.meta(a) ?? { x: mesa.e.ancho / 2, y: 40 };
      return [{ imagen: mesa.imagen(c.par, c.cara), x: p.x, y: p.y, gana: nombres.length > 1 && v.puntos[a] === top }];
    });
  }
  useEventosNuevos(v.eventos, (e) => {
    // con «reducir movimiento» la pareja no vuela: se dice con el sello (lo demás suena desde la mesa)
    if (e.t === "pareja" && mesa?.e.quieto) {
      memoriaSonido.pareja();
      if (!solo) setSello({ n: e.n, texto: "¡Pareja!", sub: [nombres[e.a], PAREJAS[e.par]?.nombre ?? ""].join(" · "), color: colorDe(e.a) });
    } else if (e.t === "turno" && e.a === yo && !solo) mesaSonido.turno();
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
  useGolpeFinal(fin && !contando, yo != null && (v.puntos[yo] ?? 0) >= Math.max(...v.puntos), yo != null && !contar);

  const asientos = nombres.map((nombre, n) => ({ n, nombre, bot: bots[n] }) as never);
  const jugado = v.fase === "jugando" ? v.jugadoMs + (ahora - recibidaEn) : v.jugadoMs;
  const puntos = v.puntos.map((p, a) => p - (debe === a ? 1 : 0));
  const tomadas = puntos.reduce((s, x) => s + x, 0);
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
            <span className="m3-pista mem-pastilla" data-testid="mesa-asiento-0"><b>{tomadas}</b> {tomadas === 1 ? "pareja" : "parejas"}</span>
          </div>
        ) : (
          <Gente asientos={asientos} juegan={v.fase === "jugando" ? [v.turno] : []} color={colorDe} detalle={(a) => <>{puntos[a] ?? 0} {puntos[a] === 1 ? "pareja" : "parejas"}</>} />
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
      {contando && <span hidden data-contando />}
      {letrero && (
        <p className="mem-letrero" role="status" style={{ left: letrero.x, top: letrero.y, "--suyo": colorDe(letrero.a) } as React.CSSProperties} data-testid="memoria-letrero">
          <b>¡Pareja!</b>
          <small>{!solo && <><Nombre de={nombres[letrero.a] ?? ""} /> · </>}<span>{PAREJAS[letrero.par]?.nombre}</span></small>
        </p>
      )}
      {cascada && contando && <Cascada cartas={caen} alFin={() => (setVisto(true), setCascada(false))} />}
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
