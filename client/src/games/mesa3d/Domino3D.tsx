/** El dominó en 3D (diseños de Luis, 26-dic-2026): el marcador arriba, los demás en sus lados y mi mano siempre al frente. */
import { useEffect, useMemo, useRef, useState } from "react";
import { Hand, Layers } from "lucide-react";
import type { Ficha, JugadaColocar, JugadaDomino, VistaDomino } from "@shared/mesa/domino";
import type { PantallaMesaProps } from "../templo/mesa";
import { Cara, Sello, sinRobot, useJugadaNueva, useMiTurno } from "../templo/mesa/vida";
import { Nombre } from "./comun3d";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import { MesaDomino } from "./domino-mesa";

const igual = (a: Ficha, b: Ficha) => a[0] === b[0] && a[1] === b[1];

export function Domino3D({ vista, jugadas, jugar, ocupado, asientos, juegan, miAsiento, ultima }: PantallaMesaProps<VistaDomino, JugadaDomino>) {
  const [mesa, setMesa] = useState<MesaDomino | null>(null);
  const [lista, setLista] = useState(false);
  const [cenital, setCenital] = useState(false);
  const [elegida, setElegida] = useState<Ficha | null>(null);
  useEffect(() => setElegida(null), [vista.mesa.length, vista.mano, ocupado]);
  const n = asientos.length, yo = miAsiento ?? -1, fm = vista.finMano;
  const validas = useMemo(() => (ocupado ? [] : jugadas), [ocupado, jugadas]);
  const colocar = useMemo(() => validas.filter((j): j is JugadaColocar => typeof j !== "string"), [validas]);
  const opcionesDe = (f: Ficha) => colocar.filter((j) => igual(j.f, f));
  const puntas = vista.mesa.length ? [vista.mesa[0].izq, vista.mesa[vista.mesa.length - 1].der] : null;
  const equipo = (i: number) => (vista.parejas ? i % 2 : i);
  const nombre = (i: number) => sinRobot(asientos[i]?.nombre ?? "");

  useEffect(() => {
    if (!mesa) return;
    let vale = true;
    void mesa.m.listas().then(() => vale && (setLista(true), mesa.e.pide()));
    return () => void (vale = false);
  }, [mesa]);
  if (mesa) {
    mesa.opciones = (f) => opcionesDe(f).map((j) => j.lado);
    mesa.alPoner = (f, lado) => poner(f, lado);
    mesa.alTocar = tocar;
    mesa.alPozo = () => validas.includes("robar") && jugar("robar");
  }
  useEffect(() => mesa?.pon(vista, miAsiento, n), [mesa, vista, miAsiento, n]);
  useEffect(() => mesa?.marca(vista.miMano.filter((f) => colocar.some((j) => igual(j.f, f))), elegida, validas.includes("robar")), [mesa, vista, colocar, elegida, validas]);
  useEffect(() => mesa?.mira(cenital), [mesa, cenital]);

  function poner(f: Ficha, lado: "izq" | "der") {
    const j = opcionesDe(f).find((x) => x.lado === lado);
    if (j) jugar(j);
    setElegida(null);
  }
  function tocar(f: Ficha) {
    const os = opcionesDe(f);
    if (!os.length) return void (colocar.length && mesaSonido.tic());
    if (elegida && igual(elegida, f)) return os.length === 1 ? poner(f, os[0].lado) : setElegida(null);
    // con el dedo: si solo cabe en una punta, va directo; si cabe en las dos, se elige
    if (os.length === 1 && !arrastrando()) poner(f, os[0].lado);
    else setElegida(f);
  }
  const arrastrando = () => mesa?.llevando ?? false;

  useMiTurno(yo >= 0 && juegan.includes(yo));
  useJugadaNueva(ultima, () => {
    if (ultima?.jugada === "robar") mesaSonido.pieza();
    else if (ultima?.jugada === "pasar") mesaSonido.tic();
  });
  // el final de cada mano: el sello y la campana, una vez
  const manoVista = useRef<number | null>(fm ? vista.mano : null);
  const [sello, setSello] = useState<{ n: number; texto: string; sub: string } | null>(null);
  useEffect(() => {
    if (!fm || manoVista.current === vista.mano) return;
    manoVista.current = vista.mano;
    setSello({ n: vista.mano, texto: fm.como === "domino" ? "¡Dominó!" : "¡Tranque!", sub: fm.como === "empate" ? "Nadie anota" : `${nombre(fm.ganador!)} · +${fm.puntos}` });
    setTimeout(() => mesaSonido.campana(), 200);
  }, [fm, vista.mano]); // eslint-disable-line react-hooks/exhaustive-deps

  const dijo = (i: number) => (ultima?.asiento === i ? (ultima.jugada === "pasar" ? "¡Paso!" : ultima.jugada === "robar" ? "Robó" : null) : null);
  // los demás, como están sentados: a mi izquierda, enfrente y a mi derecha
  const otros = Array.from({ length: n }, (_, k) => (Math.max(0, yo) + n - k) % n).filter((i) => i !== yo).reverse();
  const enOrden = yo >= 0 ? [...otros].reverse() : otros;
  const grupos = Array.from({ length: vista.parejas ? 2 : n }, (_, i) => i).sort((a, b) => Number(yo >= 0 && equipo(yo) === b) - Number(yo >= 0 && equipo(yo) === a));
  const meToca = yo >= 0 && juegan.includes(yo) && !ocupado;
  const turnoDe = juegan.length === 1 ? juegan[0] : null;

  return (
    <Lienzo<MesaDomino>
      juego="domino"
      aire={AIRES.jardin}
      crea={(e) => new MesaDomino(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={
        <div className="m3-tanteo m3-lado" data-orilla="arriba">
          <p className="m3-puntos">
            {grupos.map((g) => <span key={g} data-mio={(yo >= 0 && equipo(yo) === g) || undefined}><small {...(vista.parejas ? {} : { translate: "no" as const })}>{vista.parejas ? (yo < 0 ? `Pareja ${g + 1}` : equipo(yo) === g ? "Nosotros" : "Ellos") : nombre(g)}</small><b>{vista.puntos[g] ?? 0}</b></span>)}
            <em>a {vista.meta}</em>
          </p>
          <div className="m3-gente">
            {enOrden.map((i) => (
              <div key={i} data-juega={juegan.includes(i) || undefined} data-testid={`mesa-domino-rival-${i}`}>
                <Cara nombre={asientos[i]?.nombre ?? ""} n={i} tam={34} />
                <span><b><Nombre de={nombre(i)} /></b><small>{vista.cuantas[i]} fichas</small></span>
                {dijo(i) && <i key={ultima?.n}>{dijo(i)}</i>}
              </div>
            ))}
          </div>
        </div>
      }
      abajo={
        <>
          {elegida && puntas && opcionesDe(elegida).length > 1 && <p className="m3-pista" role="status">Cabe en las dos puntas: toca dónde la pones.</p>}
          <div className="m3-fila" data-orilla="abajo">
            {validas.includes("robar") ? (
              <button type="button" className="m3-boton claro" onClick={() => jugar("robar")} data-testid="mesa-domino-robar"><Layers aria-hidden="true" /> Robar ({vista.pozo})</button>
            ) : validas.includes("pasar") ? (
              <button type="button" className="m3-boton claro" onClick={() => jugar("pasar")} data-testid="mesa-domino-pasar"><Hand aria-hidden="true" /> Pasar</button>
            ) : (
              <span className="m3-turno" data-espera={!meToca || undefined} role="status">{fm ? "Fin de la mano" : meToca ? (vista.mesa.length ? "Te toca" : "Abre tú") : turnoDe !== null ? <>Juega <b><Nombre de={nombre(turnoDe)} /></b></> : "Un momento…"}</span>
            )}
            <span className="m3-vista" role="group" aria-label="Cómo ver la mesa">
              <button type="button" aria-pressed={!cenital} onClick={() => setCenital(false)}>3D</button>
              <button type="button" aria-pressed={cenital} onClick={() => setCenital(true)} data-testid="mesa-cenital">Superior</button>
            </span>
          </div>
        </>
      }
    >
      {sello && <Sello llave={sello.n} texto={sello.texto} sub={sello.sub} color="#9a3412" />}
      <div className="m3-teclas" role="group" aria-label="Tu mano" data-testid="mesa-domino-mano">
        {vista.miMano.map((f) => (
          <button key={f.join("-")} type="button" disabled={!opcionesDe(f).length} onClick={() => tocar(f)} data-testid={`mesa-ficha-${f[0]}-${f[1]}`} aria-label={`Ficha ${f[0]} y ${f[1]}`}>{f[0]}·{f[1]}</button>
        ))}
        {elegida && puntas && opcionesDe(elegida).map((j) => <button key={j.lado} type="button" onClick={() => poner(elegida, j.lado)} data-testid={`mesa-domino-${j.lado}`}>En la punta del {j.lado === "izq" ? puntas[0] : puntas[1]}</button>)}
      </div>
      {fm && (
        <div className="m3-mano" data-testid="mesa-domino-fin-mano">
          <h3>{fm.como === "domino" ? <><b><Nombre de={nombre(fm.ganador!)} /></b> se quedó sin fichas</> : fm.como === "tranque" ? <><b><Nombre de={nombre(fm.ganador!)} /></b> gana el tranque, con menos puntos</> : "Tranque empatado"}</h3>
          <ul>
            {fm.manos.map((m, i) => <li key={i} data-gana={(fm.equipo !== null && equipo(i) === fm.equipo) || undefined}><b><Nombre de={nombre(i)} /></b><span>{m.reduce((s, f) => s + f[0] + f[1], 0)}</span></li>)}
          </ul>
          <p>{fm.puntos ? `Anotan ${fm.puntos} puntos` : "Esta mano nadie anota"}</p>
          {validas.includes("seguir") && <button type="button" className="m3-boton claro" onClick={() => jugar("seguir")} data-testid="mesa-domino-seguir">Siguiente mano</button>}
        </div>
      )}
    </Lienzo>
  );
}
