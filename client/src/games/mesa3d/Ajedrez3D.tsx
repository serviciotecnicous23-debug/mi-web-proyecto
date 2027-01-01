/**
 * El ajedrez en 3D (diseños de Luis, 26-dic-2026): el tablero de piedra en la sala que mira a Jerusalén, las piezas que se
 * tocan o se arrastran, la repetición jugada por jugada y las colecciones que se ganan. Se mira de tres maneras: «Batalla» (al
 * comer, las estatuas se atacan y se rompen de cerca), 3D (lo mismo, de una vez) y cenital. Al terminar se cuenta cómo fue el mate.
 */
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { FastForward, Gem, Pause, Play, Rewind, RotateCcw, SwitchCamera, Undo2 } from "lucide-react";
import { AJEDREZ, antesDeLaUltima, casillaDe, nombreCasilla, sinSalida, type VistaAjedrez } from "@shared/mesa/ajedrez";
import { azarDeJugada } from "@shared/mesa/repetir";
import { CLASICA, VITRINAS } from "@shared/mesa/colecciones";
import type { PantallaMesaProps } from "../templo/mesa";
import { NOMBRE_PIEZA, PiezaAjedrez, fraseDelFinal, type PasoDelFinal } from "../templo/mesa/piezas-ajedrez";
import { Cara, useJugadaNueva, useMiTurno } from "../templo/mesa/vida";
import { Nombre } from "./comun3d";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { CintaCtx } from "../mesa/cinta";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import { MesaAjedrez, type Vestido } from "./ajedrez-mesa";
import { useVitrina } from "./mis-piezas";
import { Vitrina } from "./Vitrina";

const VALOR = [0, 1, 3, 3, 5, 9, 0];
type Foto = { t: number[]; ultima: VistaAjedrez["ultima"] };
const VISTAS = { batalla: "Batalla", "3d": "3D", cenital: "Cenital" };
type Vista = keyof typeof VISTAS;
const COMO_MIRA = "ajedrez-vista";
const guardada = (): Vista => {
  try {
    const v = localStorage.getItem(COMO_MIRA);
    return v && v in VISTAS ? (v as Vista) : "batalla";
  } catch {
    return "batalla";
  }
};

export function Ajedrez3D({ vista, jugadas, jugar, ultima, ocupado, asientos, juegan, miAsiento, apura, contar }: PantallaMesaProps<VistaAjedrez, string>) {
  const [mesa, setMesa] = useState<MesaAjedrez | null>(null);
  const [lista, setLista] = useState(false);
  const [mira, setMira] = useState(guardada);
  const cenital = mira === "cenital";
  const [volteada, setVolteada] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const [corona, setCorona] = useState<{ de: number; a: number } | null>(null);
  const [verVitrina, setVerVitrina] = useState(false);
  const mia = useVitrina("ajedrez");
  const alReves = (miAsiento === 1) !== volteada;
  const n = ultima?.n ?? 0;
  useEffect(() => {
    setSel(null);
    setCorona(null);
  }, [n, ocupado]);

  const porOrigen = useMemo(() => {
    const m = new Map<number, string[]>();
    if (!ocupado) for (const j of jugadas) m.set(casillaDe(j.slice(0, 2)), [...(m.get(casillaDe(j.slice(0, 2))) ?? []), j]);
    return m;
  }, [jugadas, ocupado]);
  const destinos = useMemo(() => (sel === null ? [] : [...new Set((porOrigen.get(sel) ?? []).map((j) => casillaDe(j.slice(2, 4))))]), [sel, porOrigen]);

  // la jugada que ya se vio entera: lo que se anuncia espera a que llegue
  const [llego, setLlego] = useState(n);
  const quieta = llego === n;
  // cómo fue el mate (o el ahogado): se cuenta al terminar, antes del resultado, y se puede volver a ver
  const [visto, setVisto] = useState(!!vista.fin && !contar);
  const [paso, setPaso] = useState<PasoDelFinal | null>(null);
  const conCuento = vista.fin?.como === "mate" || vista.fin?.como === "ahogado";
  const contando = !!vista.fin && !visto;
  const atacan = useMemo(() => (vista.fin?.como === "mate" ? sinSalida(vista.t, vista.turno).atacan : []), [vista]);
  const letrero = paso && fraseDelFinal(paso, vista.t, atacan);
  function cuenta(fin: () => void) {
    const ya = () => (setPaso(null), fin());
    if (!mesa || !conCuento) return ya();
    mesa.final(vista.turno, vista.fin!.como === "mate", setPaso, ya);
  }
  function otraVez() {
    const antes = antesDeLaUltima(vista);
    setVisto(false);
    if (antes) {
      setLlego(-1);
      mesa?.otraVez(antes, vista.t, vista.ultima, n);
    } else cuenta(() => setVisto(true));
  }

  // la repetición: cada posición que pasó por esta mesa
  const fotos = useRef<Foto[]>([]);
  const [rep, setRep] = useState<{ i: number; anda: boolean } | null>(null);
  if (!fotos.current.length || (fotos.current[fotos.current.length - 1].t.some((x, i) => x !== vista.t[i]))) fotos.current.push({ t: vista.t, ultima: vista.ultima });
  const total = fotos.current.length - 1;
  const cinta = useContext(CintaCtx);
  /** Empieza la repetición. Si la partida está entera (también la que se siguió otro día), desde la primera jugada. */
  function repetir() {
    const p = cinta?.();
    if (p && p.jugadas.length > total) {
      let e = AJEDREZ.estadoInicial(asientos.map((a) => ({ n: a.n, nombre: a.nombre, bot: null })), azarDeJugada(p.semilla, 0), p.opciones);
      const todas: Foto[] = [AJEDREZ.vistaPara(e, null)];
      p.jugadas.forEach(([a, j], i) => todas.push(AJEDREZ.vistaPara((e = AJEDREZ.aplicar(e, a, j as string, azarDeJugada(p.semilla, i + 1))), null)));
      fotos.current = todas;
    }
    setRep({ i: 0, anda: true });
  }

  // las piezas que ya ganaste de la colección que usas; las demás, de las de siempre
  const vestido = useMemo((): Vestido => {
    const tengo = mia.tengo[mia.uso] ?? [];
    const toda = tengo.length === VITRINAS.ajedrez.piezas.length;
    return { piezas: Object.fromEntries([1, 2, 3, 4, 5, 6].map((k) => [k, tengo.includes(String(k)) ? mia.uso : CLASICA])), tablero: toda ? mia.uso : CLASICA };
  }, [mia]);
  useEffect(() => {
    if (!mesa) return;
    let vale = true;
    void mesa.viste(vestido).then(() => vale && setLista(true));
    return () => void (vale = false);
  }, [mesa, vestido]);

  // donde solo se ve el final (la ciudad), se cuenta al abrir, desde la última jugada
  const [porContar, setPorContar] = useState(!!contar && conCuento);
  useEffect(() => {
    if (rep) return;
    mesa?.pon(vista.t, vista.ultima, n, { vuelve: !(contando && conCuento) });
  }, [mesa, vista, n, rep]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!mesa || !lista || !porContar) return;
    setPorContar(false);
    otraVez();
  }, [mesa, lista, porContar]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!vista.fin) setVisto(false);
  }, [vista.fin]);
  // si algo no se pudo mostrar (la pestaña escondida), el resultado sale igual
  useEffect(() => {
    if (!contando) return;
    const t = setTimeout(() => (setPaso(null), setVisto(true)), 24_000);
    return () => clearTimeout(t);
  }, [contando]);
  useEffect(() => {
    if (rep) return;
    mesa?.marca({ elegida: sel, destinos, ultima: vista.ultima ? [vista.ultima.de, vista.ultima.a] : null, jaque: vista.jaque });
  }, [mesa, sel, destinos, vista, rep]);
  useEffect(() => mesa?.mira(cenital, alReves), [mesa, cenital, alReves, !rep]); // eslint-disable-line react-hooks/exhaustive-deps

  useMiTurno(miAsiento !== null && juegan.includes(miAsiento) && quieta);
  const nueva = useRef(false);
  useJugadaNueva(ultima, () => void (nueva.current = true));
  const sigue = useRef(0);
  useEffect(() => () => clearTimeout(sigue.current), [n, rep]);

  function elige(v: Vista) {
    setMira(v);
    try {
      localStorage.setItem(COMO_MIRA, v);
    } catch {
      /* sin espacio: vale para esta partida */
    }
  }
  function mover(de: number, a: number) {
    const js = (porOrigen.get(de) ?? []).filter((j) => casillaDe(j.slice(2, 4)) === a);
    if (js.length > 1) setCorona({ de, a });
    else if (js[0]) {
      jugar(js[0]);
      setSel(null);
    }
  }
  function tocar(sq: number, arrastrada = false) {
    if (rep) return;
    if (sel !== null && destinos.includes(sq)) return mover(sel, sq);
    setSel(porOrigen.has(sq) && (arrastrada || sq !== sel) ? sq : null);
  }
  if (mesa) {
    mesa.ritmo = mira === "batalla" ? "batalla" : "rapida";
    mesa.alLlegar = (k) => {
      setLlego(k);
      if (rep) return void (rep.i === total && k === total && cuenta(() => {}));
      if (k !== n || porContar) return;
      if (contando) return cuenta(() => setVisto(true));
      if (!nueva.current) return;
      nueva.current = false;
      if (vista.jaque !== null) mesaSonido.jaque();
      // ya se vio la jugada: en este teléfono, quien sigue no espera más
      if (apura) sigue.current = window.setTimeout(apura, 900);
    };
    mesa.alTocar = tocar;
    mesa.puede = (sq) => !rep && porOrigen.has(sq);
    mesa.esDestino = (sq) => !rep && destinos.includes(sq);
  }

  // la repetición avanza sola, y la cámara sigue cada jugada de cerca
  useEffect(() => {
    if (!rep || !mesa) return;
    const f = fotos.current[rep.i], deCerca = mira === "batalla" && !!f.ultima?.come;
    const tarda = mesa.pon(f.t, f.ultima, rep.i, { ms: 900, vuelve: false });
    mesa.marca({ elegida: null, destinos: [], ultima: f.ultima ? [f.ultima.de, f.ultima.a] : null, jaque: null });
    if (f.ultima && rep.anda && !(deCerca && tarda)) mesa.sigue(f.ultima, rep.i);
    if (!rep.anda) return;
    const t = setTimeout(() => setRep((r) => r && (r.i < total ? { ...r, i: r.i + 1 } : { ...r, anda: false })), Math.max(2100, tarda + 350));
    return () => clearTimeout(t);
  }, [rep, mesa, total]); // eslint-disable-line react-hooks/exhaustive-deps

  const material = (l: 0 | 1) => vista.comidas[l].reduce((s, k) => s + VALOR[k], 0);
  const ventaja = material(0) - material(1);
  const placa = (l: 0 | 1, orilla: "arriba" | "abajo") => {
    const a = asientos[l], juega = juegan.includes(l), mas = l === 0 ? ventaja : -ventaja;
    return (
      <div className="m3-placa m3-lado" data-juega={juega || undefined} data-testid={`mesa-asiento-${l}`} {...(orilla === "arriba" ? { "data-orilla": "arriba" } : {})}>
        <Cara nombre={a?.nombre ?? ""} n={l} tam={42} />
        <span>
          <b>{a ? <Nombre de={a.nombre} /> : l === 0 ? "Blancas" : "Negras"}</b>
          <small>{vista.comidas[l].length ? [...vista.comidas[l]].sort((x, y) => x - y).map((k, i) => <PiezaAjedrez key={i} v={l === 0 ? -k : k} />) : l === 0 ? "Blancas" : "Negras"}{mas > 0 && <b className="ml-2.5">+{mas}</b>}</small>
        </span>
        {juega && !vista.fin && <em>{l === miAsiento ? "Te toca" : a?.bot ? "Pensando…" : "Su turno"}</em>}
      </div>
    );
  };
  const quien = (u: NonNullable<Foto["ultima"]>, t: number[]) => (u.enroque ? "Enroque" : <><span className="inline-block first-letter:uppercase">{NOMBRE_PIEZA[u.corona ? 1 : Math.abs(t[u.a])].toLowerCase()}</span> {nombreCasilla(u.de)} {u.come ? "×" : "–"} {nombreCasilla(u.a)}</>);
  const foto = rep && fotos.current[rep.i];
  const estado = !quieta || contando ? null : vista.fin ? (vista.fin.como === "mate" ? "¡Jaque mate!" : "¡Tablas!") : vista.jaque !== null ? "¡Jaque!" : null;
  const cuento = letrero && <p className="m3-cuento" role="status" data-testid="mesa-cuento">{letrero}</p>;
  const aviso = estado && (
    <p className="m3-fila">
      <span className="m3-turno" data-alerta role="status" data-testid={vista.fin?.como === "mate" ? "mesa-jaque-mate" : "mesa-jaque"}>{estado}</span>
      {conCuento && <button type="button" className="m3-boton claro pointer-events-auto" onClick={otraVez} data-testid="mesa-ver-mate"><RotateCcw aria-hidden="true" /> {vista.fin?.como === "mate" ? "Ver el mate" : "Ver por qué"}</button>}
    </p>
  );

  return (
    <Lienzo<MesaAjedrez>
      juego="ajedrez"
      aire={AIRES.tarde}
      crea={(e) => new MesaAjedrez(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={placa(alReves ? 0 : 1, "arriba")}
      abajo={
        rep ? (
          <>
          {cuento}
          <div className="m3-repite" data-orilla="abajo" data-testid="mesa-repeticion">
            <input type="range" min={0} max={total} value={rep.i} onChange={(ev) => setRep({ i: Number(ev.target.value), anda: false })} aria-label="Jugada de la repetición" />
            <div>
              <p><small>Repetición · {rep.i} de {total}</small><b>{foto?.ultima ? quien(foto.ultima, foto.t) : "El comienzo"}</b></p>
              <span className="m3-fila">
                <button type="button" className="m3-boton" onClick={() => setRep({ i: Math.max(0, rep.i - 1), anda: false })} aria-label="Jugada anterior"><Rewind aria-hidden="true" /></button>
                <button type="button" className="m3-boton claro" onClick={() => setRep(rep.anda ? { ...rep, anda: false } : { i: rep.i >= total ? 0 : rep.i, anda: true })} aria-label={rep.anda ? "Pausar" : "Ver la partida"}>{rep.anda ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}</button>
                <button type="button" className="m3-boton" onClick={() => setRep({ i: Math.min(total, rep.i + 1), anda: false })} aria-label="Jugada siguiente"><FastForward aria-hidden="true" /></button>
              </span>
            </div>
            <button type="button" className="m3-boton" onClick={() => setRep(null)} data-testid="mesa-repeticion-salir"><Undo2 aria-hidden="true" /> Volver a la mesa</button>
          </div>
          </>
        ) : (
          <>
            {contando && <span hidden data-contando />}
            {contar ? <div className="grid min-h-[52px] items-center" data-orilla="abajo">{cuento || aviso}</div> : cuento || aviso}
            {!contar && <div className="m3-fila" data-orilla="abajo">
              <span className="m3-vista" role="group" aria-label="Cómo ver la mesa">
                {(Object.keys(VISTAS) as Vista[]).map((v) => <button key={v} type="button" aria-pressed={mira === v} onClick={() => elige(v)} data-testid={`mesa-${v}`}>{VISTAS[v]}</button>)}
              </span>
              <button type="button" className="m3-boton" onClick={() => setVolteada((v) => !v)} aria-label="Ver desde el otro lado"><SwitchCamera aria-hidden="true" /></button>
              <button type="button" className="m3-boton" disabled={!vista.ultima} onClick={repetir} aria-label="Ver la repetición" data-testid="mesa-repetir"><Play aria-hidden="true" /></button>
              <button type="button" className="m3-boton" onClick={() => setVerVitrina(true)} aria-label="Mis piezas de colección" data-testid="mesa-vitrina"><Gem aria-hidden="true" /></button>
            </div>}
            {placa(alReves ? 1 : 0, "abajo")}
          </>
        )
      }
    >
      <div className="m3-teclas" role="group" aria-label="Las casillas del tablero">
        {Array.from({ length: 64 }, (_, k) => {
          const sq = alReves ? 63 - k : k, v = vista.t[sq], nombre = nombreCasilla(sq);
          return (
            <button key={sq} type="button" disabled={ocupado} onClick={() => tocar(sq)} data-testid={`mesa-casilla-${nombre}`} aria-label={`${nombre}${v ? `: ${NOMBRE_PIEZA[Math.abs(v)]} ${v > 0 ? "blanco" : "negro"}` : ""}${destinos.includes(sq) ? " (puedes mover aquí)" : ""}`}>
              {nombre}
            </button>
          );
        })}
      </div>
      {corona && (
        <div className="m3-elige" data-testid="mesa-corona">
          <h3>¿En qué se convierte tu peón?</h3>
          <div>
            {(["q", "r", "b", "n"] as const).map((l) => {
              const k = { q: 5, r: 4, b: 3, n: 2 }[l];
              return (
                <button key={l} type="button" aria-label={`Coronar ${NOMBRE_PIEZA[k]}`} data-testid={`mesa-corona-${l}`} onClick={() => { jugar(`${nombreCasilla(corona.de)}${nombreCasilla(corona.a)}${l}`); setCorona(null); setSel(null); }}>
                  <PiezaAjedrez v={miAsiento === 1 ? -k : k} />
                </button>
              );
            })}
          </div>
          <button type="button" className="m3-boton" onClick={() => setCorona(null)}>Cancelar</button>
        </div>
      )}
      {verVitrina && <Vitrina juego="ajedrez" cerrar={() => setVerVitrina(false)} />}
    </Lienzo>
  );
}
