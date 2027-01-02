/**
 * La generala en 3D (pedido de Luis, 31-dic-2026): se mantiene apretado el botón (o se toma el cubilete) para agitar, y al soltar salen
 * los dados; los que se tocan saltan al riel. La planilla sube desde abajo con lo que vale este tiro, lo mejor primero, y los puntos
 * vuelan a su casilla. Lo que se ve aquí es lo que la mesa ya contó, no lo que acaba de llegar por la red.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft, Dices, NotebookPen, Users, X } from "lucide-react";
import { CATEGORIAS_GENERALA as CASILLAS, EXPLICA_CAT_GENERALA, GENERALA, NOMBRE_CAT_GENERALA as NOMBRE, type CatGenerala, type GeneralaVista, type JugadaGenerala } from "@shared/mesa/generala";
import { Sube } from "../Sube";
import { centro, chispasDe, quieto, vibra } from "../chispa";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { AvisoMesa, Cara, Confeti, Sello, colorDe, quedaMs, sinRobot, useAhora, useAvisoCorto, useGolpeFinal, useMusicaDeJuego, type PropsMesa } from "../templo/mesa/vida";
import { Nombre } from "./comun3d";
import { AIRES } from "./escena";
import { MesaGenerala, antesDeAcabar, fotoG, type FotoG } from "./generala-mesa";
import { Lienzo } from "./Lienzo";
import "./generala.css";

const NADA = [false, false, false, false, false];
const PUNTOS: Record<number, [number, number][]> = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
/** La cara de un dado, chiquita. */
const Carita = ({ v, tam = 22 }: { v: number; tam?: number }) => (
  <svg className="gn-carita" viewBox="-12 -12 24 24" width={tam} height={tam} aria-hidden="true">
    <rect x="-11" y="-11" width="22" height="22" rx="5.5" />
    {(PUNTOS[v] ?? []).map(([x, y], i) => <circle key={i} cx={x * 5.6} cy={y * 5.6} r={v === 1 ? 3.3 : 2.4} />)}
  </svg>
);
/** El dibujo de cada casilla: el número, los peldaños, tres y dos, cuatro, cinco, dos veces cinco. */
const DIBUJO: Record<string, [number, number, number, 0 | 1][]> = {
  escalera: [0, 1, 2, 3, 4].map((i) => [0.6 + i * 4.7, 17.6 - i * 4.1, 4.6, 0]),
  full: [[1, 4, 6.6, 0], [8.7, 4, 6.6, 0], [16.4, 4, 6.6, 0], [4.8, 12.6, 6.6, 1], [12.5, 12.6, 6.6, 1]],
  poker: [[3, 3, 8.4, 0], [12.6, 3, 8.4, 0], [3, 12.6, 8.4, 0], [12.6, 12.6, 8.4, 0]],
  generala: [[2, 2, 6.8, 0], [15.2, 2, 6.8, 0], [8.6, 8.6, 6.8, 1], [2, 15.2, 6.8, 0], [15.2, 15.2, 6.8, 0]],
};
const Signo = ({ cat }: { cat: CatGenerala }) =>
  Number(cat) ? <Carita v={Number(cat)} tam={24} /> : cat === "doble" ? <i className="gn-doble" aria-hidden="true">×2</i> : (
    <svg className="gn-signo" viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">{DIBUJO[cat].map(([x, y, l, c], i) => <rect key={i} x={x} y={y} width={l} height={l} rx={l * 0.26} data-c={c || undefined} />)}</svg>
  );
/** Cuánto vale cada casilla grande, para saberlo antes de armarla. */
const VALE: Partial<Record<CatGenerala, number>> = { escalera: 20, full: 30, poker: 40, generala: 50, doble: 100 };
const suma = (l: (number | null)[]) => l.reduce<number>((s, x) => s + (x ?? 0), 0);
type Jugada = { cat: CatGenerala; puntos: number };
/** Lo que se puede anotar con este tiro, lo que más vale primero (a igual valor, la casilla más difícil). */
const ordena = (p: GeneralaVista["posibles"]): Jugada[] =>
  CASILLAS.flatMap((cat) => ((p?.[cat] ?? 0) > 0 ? [{ cat, puntos: p![cat]! }] : [])).sort((a, b) => b.puntos - a.puntos || CASILLAS.indexOf(b.cat) - CASILLAS.indexOf(a.cat));

function useMedia(q: string) {
  const [si, pon] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q), f = () => pon(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [q]);
  return si;
}

/** La planilla de uno: a la izquierda los números, a la derecha las grandes y el total. */
function Planilla({ fila, posibles, elegida, tocar }: { fila: (number | null)[]; posibles: GeneralaVista["posibles"]; elegida: CatGenerala | null; tocar: (c: CatGenerala, de: Element) => void }) {
  // tachar pide un segundo toque: es quedarse sin esa casilla
  const [duda, setDuda] = useState<CatGenerala | null>(null);
  useEffect(() => setDuda(null), [posibles]);
  return (
    <div className="gn-planilla">
      {CASILLAS.map((cat, i) => {
        const x = fila[i], p = posibles?.[cat], viva = x == null && p != null, estado = x != null ? (x ? "anotada" : "tachada") : duda === cat ? "duda" : p ? "posible" : "libre";
        return (
          <button
            key={cat} type="button" className="gn-casa" data-casa={cat} data-estado={estado} data-va={elegida === cat || undefined} disabled={!viva || !!elegida} title={EXPLICA_CAT_GENERALA[cat]}
            onClick={(e) => (p || duda === cat ? tocar(cat, e.currentTarget) : (mesaSonido.tic(), setDuda(cat)))}
            aria-label={x != null ? `${NOMBRE[cat]}: ${x}` : viva ? (p ? `Anotar ${p} en ${NOMBRE[cat]}` : `Tachar ${NOMBRE[cat]}`) : NOMBRE[cat]}
            data-testid={`generala-anotar-${cat}`}
          >
            <Signo cat={cat} />
            <span>{duda === cat ? "¿Tachar?" : NOMBRE[cat]}</span>
            <b>{x != null ? x || "–" : duda === cat ? 0 : p || VALE[cat] || ""}</b>
          </button>
        );
      })}
      <p className="gn-total"><span>Total</span><b><Sube n={suma(fila)} /></b></p>
    </div>
  );
}

/** Las planillas de todos, una junto a otra. */
function Todos({ planilla, nombres, yo, turno }: { planilla: (number | null)[][]; nombres: string[]; yo: number | null; turno: number | null }) {
  const total = planilla.map(suma), mas = Math.max(...total);
  return (
    <div className="gn-todos">
      <table>
        <thead>
          <tr><th><span className="sr-only">Casilla</span></th>{nombres.map((x, a) => <th key={a} data-yo={a === yo || undefined} data-juega={a === turno || undefined}><Cara nombre={x} n={a} tam={30} /><small><Nombre de={x} /></small></th>)}</tr>
        </thead>
        <tbody>
          {CASILLAS.map((cat, i) => (
            <tr key={cat} data-grande={i === 6 || undefined}>
              <th scope="row"><Signo cat={cat} /><span>{NOMBRE[cat]}</span></th>
              {planilla.map((l, a) => <td key={a} data-yo={a === yo || undefined} data-cero={l[i] === 0 || undefined}>{l[i] == null ? "" : l[i] || "–"}</td>)}
            </tr>
          ))}
        </tbody>
        <tfoot><tr><th scope="row">Total</th>{total.map((t, a) => <td key={a} data-yo={a === yo || undefined} data-mas={(t > 0 && t === mas) || undefined}>{t}</td>)}</tr></tfoot>
      </table>
    </div>
  );
}

export function Generala3D({ vista: v, nombres, bots, jugar, recibidaEn, contar }: PropsMesa<GeneralaVista, JugadaGenerala>) {
  useMusicaDeJuego("generala");
  const ahora = useAhora(250), yo = v.yo;
  // el resultado espera a que se levante el cubilete (si se abre una partida ya terminada, no)
  const [acabo, setAcabo] = useState(v.fase === "fin" && !contar), contando = v.fase === "fin" && !acabo;
  const [mesa, setMesa] = useState<MesaGenerala | null>(null);
  const [lista, setLista] = useState(false);
  const [foto, setFoto] = useState<FotoG>(() => fotoG((contar && antesDeAcabar(v)?.v) || v));
  /** La mesa ya contó todo lo que pasó: se puede jugar. */
  const [quieta, setQuieta] = useState(true);
  const [guardar, ponGuardar] = useState(NADA), guardo = useRef(NADA);
  const setGuardar = (g: boolean[]) => ponGuardar((guardo.current = g));
  const [agitando, setAgitando] = useState(false);
  const [hoja, setHoja] = useState<"mia" | "todos" | null>(null);
  const [elegida, setElegida] = useState<Jugada | null>(null);
  const [dicho, setDicho] = useState<{ n: number; que: ReactNode } | null>(null);
  const [sello, setSello] = useState<{ n: number; texto: string; sub?: string; color?: string } | null>(null);
  const [confeti, setConfeti] = useState(0);
  const [aviso, setAviso] = useAvisoCorto();
  const fija = useMedia("(min-width:1100px) and (min-height:601px)"), columna = useMedia("(min-aspect-ratio:1/1) and (max-height:600px)");
  const marco = useRef<HTMLDivElement>(null), papel = useRef<HTMLElement>(null), mandando = useRef(false), apretado = useRef(-1e4), salio = useRef<[number, number] | null>(null), vuelan = useRef(0), ultimas = useRef<Jugada[]>([]), tic = useRef(0);

  const miTurno = yo !== null && v.fase === "jugando" && v.turno === yo && foto.turno === yo, listo = miTurno && quieta && !elegida;
  const puedeTirar = listo && v.tiros < GENERALA.tiros, puedeGuardar = puedeTirar && v.tiros > 0 && !agitando, posibles = listo && v.tiros > 0 && !agitando ? v.posibles : null;
  const jugadas = posibles ? ordena(posibles) : elegida ? ultimas.current : [];
  if (posibles) ultimas.current = jugadas;
  const abierta = fija ? (hoja ?? (yo === null ? "todos" : "mia")) : hoja;

  useEffect(() => {
    if (mesa) void mesa.m.listas().then(() => setLista(true));
  }, [mesa]);

  /** Los puntos salen de los dados (o de lo que se tocó) y vuelan a su casilla. */
  const vuela = (de: [number, number] | null, a: Element | null | undefined, puntos: number, fin: () => void) => {
    const m = marco.current?.closest<HTMLElement>(".m3");
    if (!m || !a || quieto() || document.hidden) return fin();
    const r = m.getBoundingClientRect(), c = mesa!.centro(), [x0, y0] = de ? [de[0] - r.left, de[1] - r.top] : [c.x, c.y], [xa, ya] = centro(a), x1 = xa - r.left, y1 = ya - r.top, o = document.createElement("b");
    o.className = "gn-vuela";
    o.textContent = `+${puntos}`;
    m.append(o);
    const en = (x: number, y: number, s: number) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})`;
    o.animate([{ transform: en(x0, y0, 0.5), opacity: 0 }, { transform: en(x0, y0 - 34, 1.35), opacity: 1, offset: 0.3 }, { transform: en((x0 + x1) / 2, Math.min(y0, y1) - 26, 1.2), offset: 0.62 }, { transform: en(x1, y1, 0.72), opacity: 1 }], { duration: 560, easing: "cubic-bezier(.45,.05,.4,1)" }).onfinish = () => (o.remove(), fin());
  };

  // en la ciudad, la mesa del final espera a estar puesta para contar cómo acabó
  const puede = !contar || lista;
  useEffect(() => {
    if (!mesa || !puede) return;
    const di = (n: number, que: ReactNode) => setDicho({ n, que }), de = (a: number) => <b><Nombre de={nombres[a] ?? ""} /></b>;
    mesa.alEmpezar = (ev) => {
      if (ev.t === "turno" && ev.a !== yo) di(ev.n, <>Le toca a {de(ev.a)}</>);
      if (ev.t !== "tiro") return;
      setQuieta(false);
      const g = ev.dados.filter((_, i) => ev.quedan[i]).sort();
      if (ev.a !== yo) di(ev.n, g.length ? <>{de(ev.a)} guarda {g.map((d, i) => <Carita key={i} v={d} tam={23} />)}</> : <>{de(ev.a)} tira los dados</>);
      else setDicho(null);
    };
    mesa.alPasar = (ev, f, jugada) => {
      if (ev.t === "tiro") {
        setFoto(f);
        setGuardar(ev.a === yo ? ev.quedan : NADA);
        if (ev.a === yo) vibra(14);
        if (!jugada || (jugada === "generala" && ev.tiro === 1)) return;
        const mucho = jugada === "generala" || jugada === "doble";
        setSello({ n: ev.n, texto: `¡${NOMBRE[jugada]}!`, sub: ev.a !== yo ? sinRobot(nombres[ev.a] ?? "") : ev.tiro === 1 ? "¡Servida! Vale 5 puntos más" : undefined, color: mucho ? "#a8482c" : "#2b5468" });
        if (mucho) {
          setConfeti((x) => x + 1);
          mesaSonido.fiesta();
          if (ev.a === yo) vibra([30, 50, 30, 50, 80]);
        }
      } else if (ev.t === "anoto") {
        const mio = ev.a === yo, m = marco.current?.closest(".m3"), a = (mio && papel.current?.querySelector(`[data-casa="${ev.cat}"]`)) || m?.querySelector(`[data-de="${ev.a}"]`);
        if (!mio) di(ev.n, ev.puntos ? <>{de(ev.a)} anota <b>{ev.puntos}</b> en <b>{NOMBRE[ev.cat]}</b></> : <>{de(ev.a)} tacha <b>{NOMBRE[ev.cat]}</b></>);
        const k = CASILLAS.indexOf(ev.cat);
        const llega = () => {
          vuelan.current--;
          // solo su casilla: mientras volaban pudo pasar algo más
          setFoto((x) => ({ ...x, planilla: x.planilla.map((l, i) => (i === ev.a ? l.map((y, j) => (j === k ? ev.puntos : y)) : l)) }));
          if (ev.puntos) (ev.puntos >= 20 ? mesaSonido.bien : mesaSonido.frijol)();
          else mesaSonido.salto(-5);
          if (ev.puntos) requestAnimationFrame(() => chispasDe(a, { n: ev.puntos >= 20 ? 26 : 12 }));
          if (mio) setTimeout(() => (setElegida(null), setHoja(null)), quieto() ? 450 : 640);
        };
        vuelan.current++;
        if (ev.puntos) vuela(mio ? salio.current : null, a, ev.puntos, llega);
        else llega();
      } else {
        setFoto(f);
        if (ev.t === "turno") {
          const anotaba = salio.current;
          salio.current = null;
          setGuardar(NADA);
          setAgitando(false);
          if (ev.a === yo) mesaSonido.turno();
          // si estaba anotando, la hoja se cierra sola cuando los puntos ya se vieron en su casilla
          else if (!anotaba) setHoja((h) => (h === "mia" ? null : h));
        }
        if (ev.t === "servida") {
          setSello({ n: ev.n, texto: "¡GENERALA SERVIDA!", sub: ev.a === yo ? "¡Ganaste!" : `¡Gana ${nombres[ev.a]}!`, color: "#a8482c" });
          setConfeti((x) => x + 1);
          mesaSonido.fiesta();
        }
      }
    };
    mesa.alDestapar = () => {
      const t = v.planilla.map(suma).sort((a, b) => b - a), por = t[0] - (t[1] ?? 0), uno = v.ganadores.length === 1;
      setSello({ n: Date.now(), texto: !uno ? "¡Empate!" : v.ganadores[0] === yo ? "¡Ganaste!" : `¡Gana ${nombres[v.ganadores[0]] ?? ""}!`, sub: !uno ? undefined : por === 1 ? "Por un punto" : `Por ${por} puntos`, color: "#2b5468" });
      setConfeti((x) => x + 1);
      mesaSonido.fiesta();
    };
    mesa.alAcabar = () => setAcabo(true);
    mesa.alArmar = (fin) => {
      salio.current = null;
      setElegida(null);
      setAgitando(false);
      setDicho(null);
      setGuardar(v.tiros && v.turno === yo ? v.guardados : NADA);
      if (fin) setTimeout(() => setAcabo(true), 900);
    };
    mesa.alTerminar = (f) => {
      setQuieta(true);
      if (!vuelan.current) setFoto(f);
    };
    mesa.pon(v, contar);
  }, [mesa, v, puede]); // eslint-disable-line react-hooks/exhaustive-deps
  // un toque apura el final; y si la página se quedó dormida, el resultado sale igual
  useEffect(() => {
    if (!contando) return;
    const apura = () => mesa?.apuraFinal(), x = setTimeout(() => setAcabo(true), 18000);
    window.addEventListener("pointerdown", apura);
    return () => (clearTimeout(x), window.removeEventListener("pointerdown", apura));
  }, [contando, mesa]);
  useEffect(() => {
    if (!dicho) return;
    const t = setTimeout(() => setDicho(null), 3200);
    return () => clearTimeout(t);
  }, [dicho]);
  useEffect(() => mesa?.marca(puedeGuardar), [mesa, puedeGuardar, guardar]);
  // ya no quedan tiros (o ya salió la generala): la planilla sube sola cuando los dados se quedan quietos
  const tope = jugadas.length > 0 && jugadas[0].puntos >= 50;
  useEffect(() => {
    if (!listo || (v.tiros < GENERALA.tiros && !tope) || !v.tiros) return;
    const t = setTimeout(() => setHoja((h) => h ?? "mia"), quieto() ? 150 : tope ? 1900 : jugadas[0]?.puntos >= 40 ? 1300 : 650);
    return () => clearTimeout(t);
  }, [listo, v.tiros, tope]); // eslint-disable-line react-hooks/exhaustive-deps
  // lo que tapa la hoja: la mesa sube los dados para que se sigan viendo
  useLayoutEffect(() => {
    const h = papel.current;
    if (!mesa) return;
    if (!h || fija || columna) return mesa.tapa(0);
    const mide = () => mesa.tapa(h.offsetHeight + 8), ro = new ResizeObserver(mide);
    ro.observe(h);
    return () => ro.disconnect();
  }, [mesa, abierta, fija, columna]);

  const restante = quedaMs(v.restanteMs, recibidaEn, ahora), segundos = Math.ceil(restante / 1000), apura = miTurno && restante > 0 && segundos <= 10;
  useEffect(() => {
    if (!apura || segundos > 6 || segundos === tic.current) return;
    tic.current = segundos;
    mesaSonido.tic();
  }, [apura, segundos]);
  useGolpeFinal(v.fase === "fin" && !contando, yo !== null && v.ganadores.includes(yo), yo !== null && !contar);

  useEffect(() => {
    if (!hoja || fija) return;
    const cierra = (e: KeyboardEvent) => e.key === "Escape" && setHoja(null);
    addEventListener("keydown", cierra);
    return () => removeEventListener("keydown", cierra);
  }, [hoja, fija]);

  // ------------------------------------------------------------ jugar
  const agita = () => {
    if (!puedeTirar || mandando.current) return;
    apretado.current = performance.now();
    setAgitando(true);
    setHoja(null);
    setDicho(null);
    vibra(10);
    mesa?.agita();
  };
  const suelta = async () => {
    if (!agitando && performance.now() - apretado.current > 60) return;
    apretado.current = performance.now();
    setAgitando(false);
    if (!miTurno || mandando.current) return;
    mandando.current = true;
    setQuieta(false);
    const r = await jugar({ t: "tirar", guardar: guardo.current });
    mandando.current = false;
    if (r.ok) return;
    if (r.message) setAviso(r.message);
    mesa?.deshace();
  };
  const anotar = async (cat: CatGenerala, de: Element) => {
    if (!posibles || mandando.current) return;
    mandando.current = true;
    salio.current = centro(de);
    setElegida({ cat, puntos: posibles[cat] ?? 0 });
    const r = await jugar({ t: "anotar", cat });
    mandando.current = false;
    if (r.ok) return;
    salio.current = null;
    setElegida(null);
    if (r.message) setAviso(r.message);
  };
  const toca = (i: number) => {
    if (!puedeGuardar || !v.dados[i]) return;
    const g = guardo.current.map((x, k) => (k === i ? !x : x));
    setGuardar(g);
    mesaSonido.salto(g[i] ? 4 : -2);
    vibra(8);
    mesa?.guarda(g);
    // guardar los cinco es quedarse con ellos: toca anotar
    if (g.every(Boolean)) setHoja("mia");
  };
  if (mesa) {
    mesa.puedeAgitar = puedeTirar && !guardar.every(Boolean);
    mesa.sirve = () => puedeGuardar;
    mesa.alTocar = toca;
    mesa.alAgitar = agita;
    mesa.alSoltar = () => void suelta();
  }

  const todosGuardados = guardar.every(Boolean), tira = miTurno && v.tiros < GENERALA.tiros && !todosGuardados, mejores = jugadas.slice(0, 2);
  // recién anoté: la mesa todavía cuenta mis puntos, pero ya juega el que sigue
  const sigue = foto.turno === yo ? v.turno : foto.turno;
  const ronda = Math.min(v.rondas, 1 + Math.min(...foto.planilla.map((l) => l.filter((x) => x !== null).length)));
  const consejo = !miTurno || agitando || !quieta ? null : v.tiros === 0 ? "Mantén apretado para agitar, y suelta" : todosGuardados ? "Te quedas con los cinco: anótalos" : tope ? "Anótala en tu planilla" : v.tiros < GENERALA.tiros ? "Toca los dados que quieres guardar" : "Elige dónde anotar";
  const texto = dicho?.que ?? consejo;
  return (
    <Lienzo<MesaGenerala>
      juego="generala"
      aire={{ ...AIRES.tarde, hojas: false }}
      crea={(e) => new MesaGenerala(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={
        <div ref={marco} className="gn-gente m3-lado" data-orilla="arriba" data-son={nombres.length}>
          {nombres.map((x, a) => {
            const juega = foto.turno === a && foto.fase === "jugando";
            return (
              <button key={a} type="button" className="gn-persona" data-de={a} data-juega={juega || undefined} style={{ "--suyo": colorDe(a), "--queda": juega ? Math.max(0, restante / v.turnoMs) : 0 } as CSSProperties} onClick={() => setHoja("todos")} data-testid={`mesa-asiento-${a}`}>
                <i data-poco={(juega && segundos <= 10) || undefined}><Cara nombre={x} n={a} tam={34} /></i>
                <span><b><Nombre de={x} /></b><strong><Sube n={suma(foto.planilla[a] ?? [])} /><span className="sr-only"> puntos</span></strong></span>
                {bots[a] && <span className="sr-only">compañero de la computadora</span>}
              </button>
            );
          })}
        </div>
      }
      abajo={
        <div className="gn-abajo" data-orilla="abajo">
          <p className="m3-pista gn-pista" role="status" data-vacia={!texto || undefined} key={dicho?.n ?? consejo}>{texto}</p>
          {!contar && <div className="gn-barra">
            {!fija && (
              <button type="button" className="gn-libreta" data-brilla={(posibles && (!tira || mejores[0]?.puntos >= 20)) || undefined} aria-expanded={!!hoja} onClick={() => (mesaSonido.carta(), setHoja(yo === null ? "todos" : "mia"))} data-testid="generala-planilla">
                <NotebookPen aria-hidden="true" />
                <b>{posibles ? "Anotar" : "Planilla"}</b>
                <span>{posibles ? mejores.map((j) => <em key={j.cat}><strong>{j.puntos}</strong><span>{NOMBRE[j.cat]}</span></em>) : <small>Vuelta {ronda} de {v.rondas}</small>}</span>
              </button>
            )}
            {tira ? (
              <button
                type="button" className="m3-boton claro gn-tirar" data-agita={agitando || undefined} disabled={!puedeTirar && !agitando} onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); agita(); }} onPointerUp={() => void suelta()} onPointerCancel={() => void suelta()}
                // con el teclado o un lector de pantalla llega solo el «clic»: una sacudida corta y salen
                onClick={() => { if (performance.now() - apretado.current > 700) { agita(); void suelta(); } }}
                data-testid="generala-tirar"
              >
                <Dices aria-hidden="true" />
                <span>{agitando ? "¡Suelta!" : v.tiros === 0 ? "Tirar los dados" : "Tirar otra vez"}</span>
                <i role="img" aria-label={`Tiro ${v.tiros + 1} de 3`}>{[0, 1, 2].map((k) => <u key={k} data-ya={k < v.tiros || undefined} data-este={k === v.tiros || undefined} />)}</i>
                {apura && <em>{segundos}</em>}
              </button>
            ) : (
              <span className="m3-turno gn-turno" data-espera>
                {foto.fase === "preparar" ? "¡A sentarse a la mesa!" : foto.fase === "fin" ? "Terminó la partida" : miTurno || sigue === yo ? "Elige tu casilla" : <>Juega <b><Nombre de={nombres[sigue] ?? ""} /></b></>}
                {apura && <em>{segundos}</em>}
              </span>
            )}
          </div>}
        </div>
      }
    >
      {abierta && (
        <section ref={papel} className="gn-hoja" data-fija={fija || undefined} data-que={abierta} role={fija ? "region" : "dialog"} aria-label="La planilla" data-testid="generala-hoja">
          <header>
            {posibles || elegida ? <span className="gn-mano" role="img" aria-label={`Tus dados: ${[...v.dados].filter(Boolean).sort().join(", ")}`}>{[...foto.dados].filter(Boolean).sort().map((d, i) => <Carita key={i} v={d} tam={27} />)}</span> : <h3>{abierta === "todos" ? "Cómo van todos" : "Tu planilla"}</h3>}
            {yo !== null && <button type="button" className="gn-modo" aria-pressed={abierta === "todos"} onClick={() => (mesaSonido.carta(), setHoja(abierta === "todos" ? "mia" : "todos"))} data-testid="generala-todos">{abierta === "todos" ? <><ArrowLeft aria-hidden="true" /> La mía</> : <><Users aria-hidden="true" /> Comparar</>}</button>}
            {!fija && <button type="button" className="gn-x" onClick={() => setHoja(null)} aria-label="Cerrar la planilla" data-testid="generala-cerrar"><X aria-hidden="true" /></button>}
          </header>
          {abierta === "todos" ? <Todos planilla={foto.planilla} nombres={nombres} yo={yo} turno={foto.fase === "jugando" ? foto.turno : null} /> : (
            <>
              {(jugadas.length > 0 || posibles || fija) && (
                <div className="gn-jugadas" role="group" aria-label="Lo que vale este tiro">
                  {jugadas.slice(0, 3).map((j, k) => (
                    <button key={j.cat} type="button" data-mejor={k === 0 || undefined} data-va={elegida?.cat === j.cat || undefined} disabled={!posibles} style={{ "--i": k } as CSSProperties} onClick={(e) => void anotar(j.cat, e.currentTarget)} aria-label={`Anotar ${j.puntos} en ${NOMBRE[j.cat]}`} data-testid={`generala-mejor-${k}`}>
                      <strong>{j.puntos}</strong><span>{NOMBRE[j.cat]}</span>
                    </button>
                  ))}
                  {!jugadas.length && <p>{posibles ? "Nada suma con estos dados: toca una casilla para tacharla" : miTurno ? "Tira los dados para ver tus jugadas" : "Aquí verás lo que vale cada tiro"}</p>}
                </div>
              )}
              <Planilla fila={foto.planilla[yo ?? foto.turno] ?? []} posibles={posibles} elegida={elegida?.cat ?? null} tocar={(c, e) => void anotar(c, e)} />
            </>
          )}
        </section>
      )}
      <Confeti disparo={confeti} />
      {contando && <span hidden data-contando />}
      {sello && <Sello llave={sello.n} texto={sello.texto} sub={sello.sub} color={sello.color} />}
      <div className="gn-aviso"><AvisoMesa texto={aviso} /></div>
      <div className="m3-teclas" role="group" aria-label="Los dados">
        {v.dados.map((d, i) => (
          <button key={i} type="button" disabled={!puedeGuardar} aria-pressed={guardar[i]} onClick={() => toca(i)} data-testid={`generala-dado-${i}`} aria-label={d ? (guardar[i] ? `Dado ${i + 1}: ${d}, guardado` : `Dado ${i + 1}: ${d}`) : `Dado ${i + 1}`}>{d || "·"}</button>
        ))}
      </div>
    </Lienzo>
  );
}
