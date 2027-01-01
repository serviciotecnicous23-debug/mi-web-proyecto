// El teleprónter: el guion sube solo al paso de la voz. Un toque lo para y otro lo sigue; con el dedo se acomoda sin pararlo. Dentro
// de la Cabina puede esperar a Luis: avanza mientras habla y se queda quieto cuando calla (lo dice el medidor del micrófono, sin
// mandar la voz a ninguna parte). También se maneja con el teclado o con un pedal Bluetooth.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Mic, Minus, Pause, Play, Plus, StickyNote, X } from "lucide-react";
import { PASO, enReloj, enTiempo, renglonEn, type Marca, type Renglon } from "@shared/cabina-guion";
import { RenglonLeido, pedazosDe } from "./lectura";
import { usePantallaDespierta } from "./piezas";
import type { EstadoDeCabina } from "./puente";
import { bloqueEn, notaEnMedio, segundosDe, segundosQueFaltan, vecino, velocidadEn, type Bloque } from "./telepronter-paso";

export type AjustesTp = { paso: number; letraTp: number; parar: boolean; voz: boolean };
type Props = {
  texto: string;
  marcas: Marca[];
  renglones: Renglon[];
  desde: number;
  ajustes: AjustesTp;
  alAjustar: (con: Partial<AjustesTp>) => void;
  /** La Cabina, si estamos dentro de ella. */
  cabina: { estado: EstadoDeCabina | null; conectada: boolean; hablando: () => boolean; pedirVoz: (si: boolean) => void };
  alVaPor: (lugar: number) => void;
  alSalir: (lugar: number) => void;
};

const LINEA = 0.3; // (la altura a la que se lee: la misma de la flecha)

export function Telepronter({ texto, marcas, renglones, desde, ajustes, alAjustar, cabina, alVaPor, alSalir }: Props) {
  const { paso, letraTp, parar, voz } = ajustes;
  const caja = useRef<HTMLDivElement>(null), rollo = useRef<HTMLDivElement>(null), avance = useRef<HTMLDivElement>(null);
  const [corre, setCorre] = useState(false);
  const [dice, setDice] = useState("");
  const [faltan, setFaltan] = useState(0);
  const pedazos = useMemo(() => pedazosDe(texto, marcas, renglones), [texto, marcas, renglones]);
  const sigueVoz = voz && cabina.conectada && cabina.estado?.microfono !== "apagado";
  usePantallaDespierta(true);

  const bloques = useRef<Bloque[]>([]);
  const m = useRef({ y: 0, v: 0, tocando: false, manualHasta: 0, saltaHasta: 0, parada: null as number | null, anotado: 0, callado: 0 });
  const alto = () => rollo.current!.clientHeight * LINEA;
  const lugarEn = useCallback((y: number) => {
    const b = bloques.current[bloqueEn(bloques.current, y)], r = b && renglones[b.n];
    return r ? r.d + Math.floor(Math.min(1, Math.max(0, (y - b.y) / Math.max(1, b.alto))) * (r.h - r.d)) : 0;
  }, [renglones]);
  const medir = useCallback(() => {
    const hijos = [...rollo.current!.children] as HTMLElement[];
    bloques.current = hijos.map((e, i) => {
      const r = renglones[i], sigue = hijos[i + 1];
      return { n: i, y: e.offsetTop, alto: Math.max(1, (sigue ? sigue.offsetTop : e.offsetTop + e.offsetHeight) - e.offsetTop), segundos: segundosDe(r, texto, paso), nota: r.clase === "nota" };
    });
  }, [paso, renglones, texto]);
  const ponerEn = useCallback((lugar: number) => {
    const r = renglonEn(renglones, lugar), b = r && bloques.current[r.n];
    if (!r || !b) return;
    m.current.y = b.y + (Math.max(0, lugar - r.d) / Math.max(1, r.h - r.d)) * b.alto;
    rollo.current!.scrollTop = m.current.y - alto();
  }, [renglones]);
  const contar = useCallback(() => {
    const { y } = m.current, todo = bloques.current.at(-1);
    setFaltan(segundosQueFaltan(bloques.current, y));
    if (avance.current && todo) avance.current.style.transform = `scaleX(${Math.min(1, Math.max(0, y / (todo.y + todo.alto)))})`;
  }, []);

  // Al abrir, al cambiar la letra y al girar el teléfono, en el mismo renglón
  const lugarDeAhora = useRef(desde);
  useLayoutEffect(() => {
    medir();
    ponerEn(lugarDeAhora.current);
    contar();
  }, [letraTp, medir, ponerEn, contar]);
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      if (!rollo.current?.clientHeight) return;
      medir();
      ponerEn(lugarDeAhora.current);
    });
    ro.observe(rollo.current!);
    caja.current!.focus();
    return () => ro.disconnect();
  }, [medir, ponerEn]);

  const anotar = useCallback(() => {
    lugarDeAhora.current = lugarEn(m.current.y);
    alVaPor(Math.max(1, lugarDeAhora.current));
    contar();
  }, [alVaPor, contar, lugarEn]);

  const { pedirVoz, hablando } = cabina;
  useEffect(() => {
    pedirVoz(sigueVoz);
    return () => pedirVoz(false);
  }, [sigueVoz, pedirVoz]);

  useEffect(() => {
    if (!corre) return;
    let cuadro = 0, antes = performance.now();
    m.current.callado = antes;
    m.current.v = 0;
    const paso1 = (ahora: number) => {
      const dt = Math.min(0.1, (ahora - antes) / 1000), e = m.current, h = rollo.current!;
      antes = ahora;
      cuadro = requestAnimationFrame(paso1);
      if (!h.clientHeight) return; // (la Cabina escondió el marco: sigue al volver)
      if (e.tocando || ahora < e.manualHasta) {
        e.y = h.scrollTop + alto();
        e.v = 0;
        return;
      }
      const habla = !sigueVoz || hablando();
      if (habla) e.callado = ahora;
      else if (ahora - e.callado > 4000) setDice("Habla y el texto sube. Toca para pararlo.");
      if (habla) setDice("");
      const meta = habla ? velocidadEn(bloques.current, e.y) : 0;
      e.v += (meta - e.v) * Math.min(1, dt * (habla ? 5 : 9));
      const y = e.y + e.v * dt, nota = parar ? notaEnMedio(bloques.current, e.y, y, e.parada) : undefined, u = bloques.current.at(-1);
      e.y = nota ? nota.y : y;
      h.scrollTop = e.y - alto();
      if (ahora - e.anotado > 700) {
        e.anotado = ahora;
        anotar();
      }
      if (nota) {
        e.parada = nota.n;
        setCorre(false);
        setDice("Toca para seguir");
      } else if (u && e.y >= u.y + u.alto) {
        setCorre(false);
        setDice("Llegaste al final");
      }
    };
    cuadro = requestAnimationFrame(paso1);
    return () => {
      cancelAnimationFrame(cuadro);
      anotar();
    };
  }, [corre, parar, sigueVoz, hablando, anotar]);

  const alternar = useCallback(() => {
    setDice("");
    setCorre((c) => !c);
  }, []);
  const saltar = useCallback((hacia: 1 | -1) => {
    const b = vecino(bloques.current, m.current.y, hacia, (n) => renglones[n].clase !== "vacio");
    if (!b) return;
    m.current.y = b.y;
    m.current.parada = b.nota ? b.n : null;
    rollo.current!.scrollTo({ top: b.y - alto(), behavior: "smooth" });
    m.current.saltaHasta = m.current.manualHasta = performance.now() + 450;
    setTimeout(anotar, 460);
  }, [anotar, renglones]);
  const cambiarPaso = (x: number) => alAjustar({ paso: Math.min(PASO.rapido, Math.max(PASO.lento - 20, paso + x)) });
  const cambiarLetra = (x: number) => alAjustar({ letraTp: Math.min(96, Math.max(22, letraTp + x)) });
  const salir = () => {
    setCorre(false);
    alSalir(Math.max(1, lugarEn(m.current.y)));
  };

  const suelto = () => {
    m.current.tocando = false;
    m.current.manualHasta = performance.now() + 700;
  };
  const { estado } = cabina;
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      ref={caja}
      className="cab-tp"
      data-corre={corre ? "" : undefined}
      tabIndex={-1}
      role="dialog"
      aria-label="Teleprónter"
      onKeyDown={(e) => {
        const hacer = { " ": alternar, Enter: alternar, ArrowDown: () => saltar(1), PageDown: () => saltar(1), ArrowRight: () => saltar(1), ArrowUp: () => saltar(-1), PageUp: () => saltar(-1), ArrowLeft: () => saltar(-1), "+": () => cambiarPaso(10), "-": () => cambiarPaso(-10), Escape: salir }[e.key];
        if (!hacer || (e.target instanceof HTMLButtonElement && (e.key === " " || e.key === "Enter"))) return;
        e.preventDefault();
        hacer();
      }}
      data-testid="telepronter"
    >
      <div className="cab-tp-alto">
        <p data-testid="tp-tiempo">
          {estado?.alAire && estado.desde && <span data-alaire="">Al aire {enReloj((ahora - estado.desde) / 1000)}</span>}
          <span>{estado?.cancion && estado.quedan != null ? `Música: ${enReloj(estado.quedan)}` : `Faltan ${enTiempo(faltan)}`}</span>
        </p>
        <button type="button" className="cab-tp-chapa" aria-pressed={parar} onClick={() => alAjustar({ parar: !parar })} title="Se detiene al llegar a una nota"><StickyNote aria-hidden="true" />Notas</button>
        {cabina.conectada && <button type="button" className="cab-tp-chapa" aria-pressed={voz} onClick={() => alAjustar({ voz: !voz })} title="Avanza solo mientras hablas" data-testid="tp-voz"><Mic aria-hidden="true" />Mi voz</button>}
        <button type="button" className="cab-redondo" style={{ background: "#2a1a3a" }} onClick={salir} aria-label="Salir del teleprónter" data-testid="tp-salir"><X aria-hidden="true" /></button>
      </div>
      <div
        ref={rollo}
        className="cab-tp-rollo"
        style={{ "--letra-tp": `${letraTp}px` } as React.CSSProperties}
        onClick={alternar}
        onTouchStart={() => (m.current.tocando = true)}
        onTouchEnd={suelto}
        onTouchCancel={suelto}
        onWheel={() => (m.current.manualHasta = performance.now() + 500)}
        onScroll={() => {
          const y = rollo.current!.scrollTop + alto();
          // (lo que mueve el propio teleprónter no es Luis acomodándolo)
          if (corre || performance.now() < m.current.saltaHasta || Math.abs(y - m.current.y) < 2) return;
          m.current.y = y;
          lugarDeAhora.current = lugarEn(m.current.y);
          m.current.parada = null;
          contar();
        }}
        data-testid="tp-rollo"
      >
        {renglones.map((r, i) => <RenglonLeido key={i} r={r} pedazos={pedazos[i]} />)}
      </div>
      <div className="cab-tp-linea" style={{ top: `calc((100% - 92px - env(safe-area-inset-bottom, 0px)) * ${LINEA})` }} aria-hidden="true" />
      {dice && <p className="cab-tp-dice" role="status">{dice}</p>}
      <div className="cab-tp-bajo">
        <div className="cab-tp-ajuste">
          <button type="button" className="cab-redondo" onClick={() => cambiarPaso(-10)} aria-label="Más lento"><Minus aria-hidden="true" /></button>
          <span><b data-testid="tp-paso">{paso}</b>por min</span>
          <button type="button" className="cab-redondo" onClick={() => cambiarPaso(10)} aria-label="Más rápido"><Plus aria-hidden="true" /></button>
        </div>
        <button type="button" className="cab-tp-sigue" onClick={alternar} aria-label={corre ? "Parar" : "Empezar"} data-testid="tp-sigue">{corre ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}</button>
        <div className="cab-tp-ajuste">
          <button type="button" className="cab-redondo" onClick={() => cambiarLetra(-4)} aria-label="Letra más chica"><Minus aria-hidden="true" /></button>
          <span><b>{letraTp}</b>letra</span>
          <button type="button" className="cab-redondo" onClick={() => cambiarLetra(4)} aria-label="Letra más grande"><Plus aria-hidden="true" /></button>
        </div>
      </div>
      <div className="cab-tp-avance" ref={avance} aria-hidden="true" />
    </div>
  );
}
