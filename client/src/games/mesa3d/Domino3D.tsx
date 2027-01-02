/**
 * El dominó en 3D (diseños de Luis, 26-dic-2026): el marcador arriba, los demás en sus lados y mi mano siempre al frente. Cada jugada se ve
 * pasar en la mesa (domino-mesa.ts) y al terminar la mano se cuenta ahí mismo: aquí van el sello, los números y los puntos que vuelan.
 */
import { useEffect, useMemo, useState } from "react";
import { Hand, Layers } from "lucide-react";
import type { Ficha, JugadaColocar, JugadaDomino, VistaDomino } from "@shared/mesa/domino";
import { tf } from "@/idioma/contexto";
import type { PantallaMesaProps } from "../templo/mesa";
import { Cara, Sello, sinRobot, useMiTurno } from "../templo/mesa/vida";
import { Sube } from "../Sube";
import { Nombre } from "./comun3d";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import { MesaDomino, type PasoFinal } from "./domino-mesa";
import "./domino.css";

const igual = (a: Ficha, b: Ficha) => a[0] === b[0] && a[1] === b[1];

export function Domino3D({ vista, jugadas, jugar, ocupado, asientos, juegan, miAsiento, ultima, apura, contar }: PantallaMesaProps<VistaDomino, JugadaDomino>) {
  const [mesa, setMesa] = useState<MesaDomino | null>(null);
  const [lista, setLista] = useState(false);
  const [cenital, setCenital] = useState(false);
  const [elegida, setElegida] = useState<Ficha | null>(null);
  useEffect(() => setElegida(null), [vista.mesa.length, vista.mano, ocupado]);
  const num = ultima?.n ?? 0, n = asientos.length, yo = miAsiento ?? -1, fm = vista.finMano;
  const validas = useMemo(() => (ocupado ? [] : jugadas), [ocupado, jugadas]);
  const colocar = useMemo(() => validas.filter((j): j is JugadaColocar => typeof j !== "string"), [validas]);
  const opcionesDe = (f: Ficha) => colocar.filter((j) => igual(j.f, f));
  const puntas = vista.mesa.length ? [vista.mesa[0].izq, vista.mesa[vista.mesa.length - 1].der] : null;
  const equipo = (i: number) => (vista.parejas ? i % 2 : i);
  const nombre = (i: number) => sinRobot(asientos[i]?.nombre ?? "");

  // la jugada que ya se vio caer: el turno de quien sigue se anuncia cuando llega
  const [llego, setLlego] = useState(vista.mesa.length || num ? num : -1);
  const quieta = llego === num;
  // cómo terminó la mano se ve en la mesa antes de la tarjeta (y antes del resultado); al abrir una partida que ya estaba así, no se repite
  const [contada, setContada] = useState(fm && !contar ? vista.mano : 0);
  const [anotada, setAnotada] = useState(contada);
  const [sello, setSello] = useState<{ n: number; texto: string; sub: string } | null>(null);
  const [suma, setSuma] = useState<(number | null)[] | null>(null);
  const [gana, setGana] = useState(false);
  const [paso, setPaso] = useState<{ de: number; n: number } | null>(null);
  const [sitios, setSitios] = useState<{ x: number; y: number }[]>([]);
  const pendiente = !!fm && contada !== vista.mano, falta = !!fm && anotada !== vista.mano;
  const total = (m: Ficha[]) => m.reduce((s, f) => s + f[0] + f[1], 0);
  // si pasé yo, el letrero va debajo de mi atril: encima está mi ficha tocando la mesa
  const letrero = paso && sitios[paso.de === yo ? n : paso.de];
  const sumas = pendiente ? suma : vista.fase === "fin" ? fm?.manos.map((m) => (m.length ? total(m) : null)) : null;
  const gano = (i: number) => fm !== null && fm.equipo !== null && equipo(i) === fm.equipo;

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
    mesa.alApurar = () => apura?.();
    mesa.alLlegar = setLlego;
    mesa.alUbicar = setSitios;
    mesa.alPasar = (de) => setPaso({ de, n: num });
    mesa.alFinal = alFinal;
  }
  // pasando el teléfono, las fichas se reparten cuando quien juega ya destapó la mesa
  const tapada = yo >= 0 && juegan.includes(yo) && !jugadas.length && !fm;
  useEffect(() => {
    if (lista && !tapada) mesa?.pon(vista, miAsiento, n, ultima, contar);
  }, [mesa, lista, tapada, vista, miAsiento, n]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => mesa?.marca(quieta ? vista.miMano.filter((f) => colocar.some((j) => igual(j.f, f))) : [], elegida, quieta && validas.includes("robar")), [mesa, lista, vista, colocar, elegida, validas, quieta]);
  useEffect(() => mesa?.mira(cenital), [mesa, cenital]);
  useEffect(() => {
    if (!paso) return;
    const t = setTimeout(() => setPaso(null), 1950);
    return () => clearTimeout(t);
  }, [paso]);
  // si algo no se pudo mostrar (la pestaña escondida), la partida sigue igual
  useEffect(() => {
    if (!pendiente) return;
    const t = setTimeout(() => alFinal({ que: "listo" }), 24_000);
    return () => clearTimeout(t);
  }, [pendiente]); // eslint-disable-line react-hooks/exhaustive-deps

  function alFinal(p: PasoFinal) {
    if (!fm) return;
    if (p.que === "sello") {
      const [a, b] = puntas ?? [0, 0];
      setPaso(null);
      setSello({ n: vista.mano, texto: fm.como === "domino" ? "¡Dominó!" : "¡Tranque!", sub: fm.como === "domino" ? nombre(fm.ganador!) : a === b ? tf("Nadie tiene {0}", a) : tf("Nadie tiene {0} ni {1}", a, b) });
    } else if (p.que === "suma") setSuma(p.suma);
    else if (p.que === "gana") setGana(true);
    else if (p.que === "vuelan") vuelan();
    else if (p.que === "anota") (setAnotada(vista.mano), setSuma(null));
    else {
      setSuma(null);
      setGana(false);
      if (p.que === "cae") return;
      setSello(null);
      setAnotada(vista.mano);
      setContada(vista.mano);
    }
  }
  /** Lo que le quedó a cada quien sale volando hacia el marcador de quien ganó la mano. */
  function vuelan() {
    const raiz = mesa?.e.lienzo.parentElement, meta = raiz?.querySelector(`[data-grupo="${fm!.equipo}"] b`)?.getBoundingClientRect();
    if (!raiz || !meta || mesa!.e.quieto) return;
    raiz.querySelectorAll<HTMLElement>(`.dom-suma:not([data-de="${fm!.ganador}"])`).forEach((o, i) => {
      const c = o.getBoundingClientRect(), x = meta.left + meta.width / 2 - c.left - c.width / 2, y = meta.top + meta.height / 2 - c.top - c.height / 2;
      o.animate([{ transform: "none" }, { transform: `translate(${x * 0.3}px,${y * 0.1 + 18}px) scale(1.18)`, offset: 0.32 }, { transform: `translate(${x}px,${y}px) scale(.55)`, opacity: 0.9 }], { duration: 500, delay: i * 30, easing: "cubic-bezier(.5,0,.8,.7)", fill: "both" });
    });
  }
  function poner(f: Ficha, lado: "izq" | "der") {
    const j = opcionesDe(f).find((x) => x.lado === lado);
    if (j) (mesa?.manda(f), jugar(j));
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

  const meToca = yo >= 0 && juegan.includes(yo) && !ocupado && quieta;
  useMiTurno(yo >= 0 && juegan.includes(yo) && quieta && !pendiente);
  // mientras su ficha va por el aire, todavía es el turno de quien la jugó
  const turnoDe = quieta || ultima?.asiento === yo ? (juegan.length === 1 && juegan[0] !== yo ? juegan[0] : null) : ultima && ultima.jugada !== "seguir" ? ultima.asiento : null;
  // los demás, como están sentados: a mi izquierda, enfrente y a mi derecha
  const otros = Array.from({ length: n }, (_, k) => (Math.max(0, yo) + n - k) % n).filter((i) => i !== yo).reverse();
  const enOrden = yo >= 0 ? [...otros].reverse() : otros;
  const grupos = Array.from({ length: vista.parejas ? 2 : n }, (_, i) => i).sort((a, b) => Number(yo >= 0 && equipo(yo) === b) - Number(yo >= 0 && equipo(yo) === a));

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
            {grupos.map((g) => <span key={g} data-grupo={g} data-mio={(yo >= 0 && equipo(yo) === g) || undefined} data-gana={(pendiente && !falta && fm.equipo === g) || undefined}><small>{vista.parejas ? (yo < 0 ? `Pareja ${g + 1}` : equipo(yo) === g ? "Nosotros" : "Ellos") : <Nombre de={nombre(g)} />}</small><b><Sube n={(vista.puntos[g] ?? 0) - (falta && fm.equipo === g ? fm.puntos : 0)} ms={450} /></b></span>)}
            <em>a {vista.meta}</em>
          </p>
          <div className="m3-gente">
            {enOrden.map((i) => (
              <div key={i} data-juega={turnoDe === i || undefined} data-testid={`mesa-domino-rival-${i}`}>
                <Cara nombre={asientos[i]?.nombre ?? ""} n={i} tam={34} />
                <span><b><Nombre de={nombre(i)} /></b><small>{vista.cuantas[i]} {vista.cuantas[i] === 1 ? "ficha" : "fichas"}</small></span>
                {ultima?.asiento === i && ultima.jugada === "robar" && <i key={num}>Robó</i>}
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
              <span className="m3-turno" data-espera={!meToca || pendiente || undefined} role="status">{fm ? "Fin de la mano" : meToca ? (vista.mesa.length ? "Te toca" : "Abre tú") : turnoDe !== null ? <>Juega <b><Nombre de={nombre(turnoDe)} /></b></> : "Un momento…"}</span>
            )}
            {!contar && (
              <span className="m3-vista" role="group" aria-label="Cómo ver la mesa">
                <button type="button" aria-pressed={!cenital} onClick={() => setCenital(false)}>3D</button>
                <button type="button" aria-pressed={cenital} onClick={() => setCenital(true)} data-testid="mesa-cenital">Superior</button>
              </span>
            )}
          </div>
        </>
      }
    >
      {pendiente && vista.fase === "fin" && <span hidden data-contando />}
      {paso && letrero && <p key={paso.n} className="dom-paso" role="status" style={{ left: letrero.x, top: letrero.y }} data-testid="mesa-domino-paso"><small><Nombre de={nombre(paso.de)} /></small><b>¡Paso!</b></p>}
      {sumas?.map((s, i) => s !== null && sitios[i] && <b key={i} className="dom-suma" data-de={i} data-luego={!pendiente || undefined} data-gana={((gana || !pendiente) && gano(i)) || undefined} style={{ left: sitios[i].x, top: sitios[i].y }} data-testid={`mesa-domino-suma-${i}`}>{s}</b>)}
      {sello && <Sello llave={sello.n} texto={sello.texto} sub={sello.sub} color="#9a3412" />}
      <div className="m3-teclas" role="group" aria-label="Tu mano" data-testid="mesa-domino-mano">
        {vista.miMano.map((f) => (
          <button key={f.join("-")} type="button" disabled={!opcionesDe(f).length} onClick={() => tocar(f)} data-testid={`mesa-ficha-${f[0]}-${f[1]}`} aria-label={`Ficha ${f[0]} y ${f[1]}`}>{f[0]}·{f[1]}</button>
        ))}
        {elegida && puntas && opcionesDe(elegida).map((j) => <button key={j.lado} type="button" onClick={() => poner(elegida, j.lado)} data-testid={`mesa-domino-${j.lado}`}>En la punta del {j.lado === "izq" ? puntas[0] : puntas[1]}</button>)}
      </div>
      {fm && !pendiente && vista.fase === "finMano" && (
        <div className="m3-mano" data-testid="mesa-domino-fin-mano">
          <h3>{fm.como === "empate" ? "Tranque empatado" : nombre(fm.ganador!) === "Tú" ? (fm.como === "domino" ? "Te quedaste sin fichas" : "Ganas el tranque, con menos puntos") : <><b><Nombre de={nombre(fm.ganador!)} /></b> {fm.como === "domino" ? "se quedó sin fichas" : "gana el tranque, con menos puntos"}</>}</h3>
          <ul>
            {fm.manos.map((m, i) => <li key={i} data-gana={gano(i) || undefined}><b><Nombre de={nombre(i)} /></b><span>{total(m)}</span></li>)}
          </ul>
          <p>{fm.puntos ? `Anotan ${fm.puntos} puntos` : "Esta mano nadie anota"}</p>
          {validas.includes("seguir") && <button type="button" className="m3-boton claro" onClick={() => jugar("seguir")} data-testid="mesa-domino-seguir">Siguiente mano</button>}
        </div>
      )}
    </Lienzo>
  );
}
