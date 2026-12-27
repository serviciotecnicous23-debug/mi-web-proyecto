/**
 * El ajedrez en 3D (diseños de Luis, 26-dic-2026): el tablero de piedra en la sala que mira a Jerusalén, las piezas que se
 * tocan o se arrastran, la vista 3D y la cenital, la repetición jugada por jugada y las colecciones que se ganan.
 */
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { FastForward, Gem, Pause, Play, Rewind, SwitchCamera, Undo2 } from "lucide-react";
import { AJEDREZ, casillaDe, nombreCasilla, type VistaAjedrez } from "@shared/mesa/ajedrez";
import { azarDeJugada } from "@shared/mesa/repetir";
import { CLASICA, VITRINAS } from "@shared/mesa/colecciones";
import type { PantallaMesaProps } from "../templo/mesa";
import { NOMBRE_PIEZA, PiezaAjedrez } from "../templo/mesa/piezas-ajedrez";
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

export function Ajedrez3D({ vista, jugadas, jugar, ultima, ocupado, asientos, juegan, miAsiento }: PantallaMesaProps<VistaAjedrez, string>) {
  const [mesa, setMesa] = useState<MesaAjedrez | null>(null);
  const [lista, setLista] = useState(false);
  const [cenital, setCenital] = useState(false);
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

  useEffect(() => {
    if (rep) return;
    mesa?.pon(vista.t, vista.ultima, n);
  }, [mesa, vista, n, rep]);
  useEffect(() => {
    if (rep) return;
    mesa?.marca({ elegida: sel, destinos, ultima: vista.ultima ? [vista.ultima.de, vista.ultima.a] : null, jaque: vista.jaque });
  }, [mesa, sel, destinos, vista, rep]);
  useEffect(() => mesa?.mira(cenital, alReves), [mesa, cenital, alReves, !rep]); // eslint-disable-line react-hooks/exhaustive-deps

  useMiTurno(miAsiento !== null && juegan.includes(miAsiento));
  useJugadaNueva(ultima, () => {
    if (vista.jaque !== null) setTimeout(() => mesaSonido.jaque(), 620);
  });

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
    mesa.alTocar = tocar;
    mesa.puede = (sq) => !rep && porOrigen.has(sq);
    mesa.esDestino = (sq) => !rep && destinos.includes(sq);
  }

  // la repetición avanza sola, y la cámara sigue cada jugada de cerca
  useEffect(() => {
    if (!rep || !mesa) return;
    const f = fotos.current[rep.i];
    mesa.pon(f.t, f.ultima, rep.i, 900);
    mesa.marca({ elegida: null, destinos: [], ultima: f.ultima ? [f.ultima.de, f.ultima.a] : null, jaque: null });
    if (f.ultima && rep.anda) mesa.sigue(f.ultima, rep.i);
    if (!rep.anda) return;
    const t = setTimeout(() => setRep((r) => r && (r.i < total ? { ...r, i: r.i + 1 } : { ...r, anda: false })), 2100);
    return () => clearTimeout(t);
  }, [rep, mesa, total]);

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
  const quien = (u: NonNullable<Foto["ultima"]>, t: number[]) => (u.enroque ? "Enroque" : <><span>{NOMBRE_PIEZA[u.corona ? 1 : Math.abs(t[u.a])]}</span> {nombreCasilla(u.de)} {u.come ? "×" : "–"} {nombreCasilla(u.a)}</>);
  const foto = rep && fotos.current[rep.i];
  const estado = vista.fin ? (vista.fin.como === "mate" ? "¡Jaque mate!" : "Tablas") : vista.jaque !== null ? "¡Jaque!" : null;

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
        ) : (
          <>
            {estado && <span className="m3-turno" data-alerta role="status" data-testid={vista.fin?.como === "mate" ? "mesa-jaque-mate" : "mesa-jaque"}>{estado}</span>}
            <div className="m3-fila" data-orilla="abajo">
              <span className="m3-vista" role="group" aria-label="Cómo ver la mesa">
                <button type="button" aria-pressed={!cenital} onClick={() => setCenital(false)}>3D</button>
                <button type="button" aria-pressed={cenital} onClick={() => setCenital(true)} data-testid="mesa-cenital">Cenital</button>
              </span>
              <button type="button" className="m3-boton" onClick={() => setVolteada((v) => !v)} aria-label="Ver desde el otro lado"><SwitchCamera aria-hidden="true" /></button>
              <button type="button" className="m3-boton" disabled={!vista.ultima} onClick={repetir} aria-label="Ver la repetición" data-testid="mesa-repetir"><Play aria-hidden="true" /></button>
              <button type="button" className="m3-boton" onClick={() => setVerVitrina(true)} aria-label="Mis piezas de colección" data-testid="mesa-vitrina"><Gem aria-hidden="true" /></button>
            </div>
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
