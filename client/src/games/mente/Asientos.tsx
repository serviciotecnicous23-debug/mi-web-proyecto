/** Los asientos del banquete: con las pistas se sabe quién va en cada lugar. Las reglas están en shared/mente/asientos.ts. */
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { Check, ChevronDown, Lock, MoveHorizontal, X } from "lucide-react";
import { ASIENTOS, cumple, type EstadoAsientos, type Mesa, type PistaDeMesa } from "@shared/mente/asientos";
import { NARRADORES } from "@shared/mesa/caminos";
import { citaDe } from "@shared/mente/citas";
import { idiomaActual, t, tf } from "@/idioma/contexto";
import { brasas, centro, chispas } from "@/games/chispa";
import { anima, son, useLuego } from "./demas1";
import { agarra, quieto, useDoble, useEscondidos, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-2.css";
import "./mente-demas1.css";

export const motor = ASIENTOS;
const cara = (id: string) => `/arte-juegos/v1/retratos/cara/${id}.webp`;
/** La hermana de Moisés es «María» en la Reina-Valera; en las demás lenguas lleva su propio nombre, no el de la madre de Jesús. */
const nombre = (id: string) => (id === "miriam" && idiomaActual().codigo !== "es" ? t("Miriam") : t(NARRADORES[id]));
/** Las mismas palabras para las tres lenguas: {0} y {1} son los nombres. */
export function dicePista(m: Mesa, p: PistaDeMesa): string {
  const a = nombre(m.gente[p.a]), b = p.b === undefined ? "" : nombre(m.gente[p.b]);
  switch (p.c) {
    case "al-lado": return tf("{0} está al lado de {1}", a, b);
    case "no-al-lado": return tf("{0} no está al lado de {1}", a, b);
    case "mas-izquierda": return tf("{0} está más a la izquierda que {1}", a, b);
    case "justo-izquierda": return tf("{0} está justo a la izquierda de {1}", a, b);
    case "en-punta": return tf("{0} está en una punta", a);
    case "no-en-punta": return tf("{0} no está en una punta", a);
    case "con-entre": return p.n === 1 ? tf("Entre {0} y {1} hay una persona", a, b) : tf("Entre {0} y {1} hay {2} personas", a, b, p.n!);
    case "en-medio": return tf("{0} está justo en el medio", a);
  }
}
type Extra = { k: number; o: number[]; usadas: number[] };
/** Camina desde `dx` hasta su sitio, a pasitos, y se sienta con un brinquito. `alto`: el rodeo que da para no chocar. */
const camina = (el: Element | null | undefined, dx: number, dy: number, { ms = 820, tarda = 0, alto = 0 } = {}) => {
  const pasos = Math.max(3, Math.min(7, Math.round(Math.abs(dx) / 45)));
  const cuadros: Keyframe[] = Array.from({ length: pasos * 2 + 1 }, (_, i) => {
    const u = i / (pasos * 2), bote = i % 2 ? -8 : 0;
    return { translate: `${dx * (1 - u)}px ${dy * (1 - u) + bote - Math.sin(Math.PI * u) * alto}px`, rotate: `${i % 2 ? (i % 4 === 1 ? 7 : -7) : 0}deg`, scale: "1", offset: u * 0.82 };
  });
  cuadros.push({ translate: "0px 3px", rotate: "0deg", scale: "1.1 .86", offset: 0.88 }, { translate: "0px -9px", scale: ".96 1.06", offset: 0.94 }, { translate: "0px 0px", rotate: "0deg", scale: "1", offset: 1 });
  anima(el, cuadros, { duration: ms, delay: tarda, fill: "backwards" });
};
/** Las copas (jugo de uva) y las velas que se encienden cuando la mesa queda bien. */
const Brindis = ({ n }: { n: number }) => (
  <div className="as-brindis" aria-hidden="true" style={{ "--n": n } as React.CSSProperties}>
    {Array.from({ length: n }, (_, i) => <span key={i} style={{ "--i": i, "--g": i < n / 2 ? 1 : -1 } as React.CSSProperties}><em className="as-copa"><b /></em>{i < n - 1 && <em className="as-vela"><b /></em>}</span>)}
  </div>
);

export default function Asientos({ e, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoAsientos>) {
  /** La mesa recién completa se queda un momento a la vista. */
  const [vista, setVista] = useState<number | null>(null), [sel, setSel] = useState<number | null>(null), [dice, setDice] = useState<string | null>(null), [malas, setMalas] = useState(false), [jala, setJala] = useState<{ s: number; x: number } | null>(null);
  const fila = useRef<HTMLDivElement>(null), dedo = useRef<{ id: number; s: number; x0: number; antes: number | null } | null>(null), tocado = useRef(-1e4), doble = useDoble();
  const acabo = e.fin !== null, k = Math.min(vista ?? e.k, e.mesas.length - 1), m = e.mesas[k], n = m.gente.length, parada = quieta || vista !== null;
  const x: Extra = extra?.k === k ? extra : { k, o: empieza(m), usadas: [] }, o = m.hecha || (acabo && e.fin !== 1) ? m.sol : conDados(m, x.o);
  const viva = e.nivel === "facil" && !m.hecha, indicios = useRef<HTMLDivElement>(null), abajo = useEscondidos(indicios);
  // cada mesa se empieza a leer por su primera pista
  useEffect(() => { indicios.current?.scrollTo(0, 0); }, [k]);
  const sigue = () => (setVista(null), setSel(null), setMalas(false)), desde = useRef(0);
  useEffect(() => {
    if (vista === null || acabo) return;
    const y = setTimeout(sigue, quieto() ? 900 : 3100);
    return () => clearTimeout(y);
  }, [vista, acabo]);
  const luego = useLuego(), cambio = useRef<{ a: number; b: number; ra: DOMRect; rb: DOMRect } | null>(null);
  const caras = () => [...(fila.current?.querySelectorAll<HTMLElement>(".mn-silla") ?? [])];
  /** Los de una mesa nueva llegan caminando, cada uno desde su lado. Al volver a una partida empezada ya están sentados. */
  const sentados = useRef(!extra && !e.k && !m.fallas && !m.dados.some(Boolean) ? -1 : e.k);
  useLayoutEffect(() => {
    if (acabo || sentados.current === k) return;
    sentados.current = k;
    const s = caras();
    s.forEach((el, i) => {
      const izq = i < s.length / 2, r = el.getBoundingClientRect(), dx = izq ? -r.right - 10 : innerWidth - r.left + 10, orden = izq ? i : s.length - 1 - i;
      for (const x of el.querySelectorAll("img,b")) camina(x, dx, 0, { ms: 820 + orden * 70, tarda: orden * 110 });
    });
    if (!quieto()) son.pasos(9, 0.115, 0.08);
  }, [k]);
  // los dos que cambian se cruzan caminando: uno pasa por delante y el otro por detrás
  useLayoutEffect(() => {
    const c = cambio.current;
    if (!c) return;
    cambio.current = null;
    const s = caras();
    for (const [a, de, alto] of [[c.b, c.ra, 40], [c.a, c.rb, -26]] as const) {
      const img = s[a]?.querySelector("img");
      if (!img) continue;
      const r = img.getBoundingClientRect();
      camina(img, de.left - r.left, de.top - r.top, { ms: 560, alto });
      camina(s[a].querySelector("b"), de.left - r.left, 0, { ms: 560, alto: alto / 2 });
    }
  });
  /** La mesa quedó bien: saltan de uno en uno, se sirven las copas, prenden las velas y brindan. */
  useEffect(() => {
    if (vista === null || quieto()) return;
    desde.current = performance.now();
    const n = e.mesas[vista].gente.length;
    for (let i = 0; i < n; i++) (son.sirve(0.25 + i * 0.1), son.vela(0.55 + i * 0.12, i));
    luego(1650, () => {
      son.brindis();
      for (const c of fila.current?.parentElement?.querySelectorAll(".as-copa") ?? []) {
        const [x, y] = centro(c);
        chispas(x, y - 8, { n: 5, fuerza: 0.45, arriba: 0.9 });
      }
    });
    if (acabo) {
      son.pasos(14, 0.12, 0.2);
      luego(2300, () => {
        son.brindis();
        brasas(innerWidth / 2, innerHeight * 0.62, { n: 34, ancho: innerWidth * 0.9, fuerza: 1.5 });
      });
    }
  }, [vista]);
  useEffect(() => {
    if (!dice) return;
    const y = setTimeout(() => setDice(null), 3200);
    return () => clearTimeout(y);
  }, [dice]);
  const cambia = (a: number, b: number) => {
    if (a === b || m.dados[a] || m.dados[b]) return suena.no();
    const s = caras(), ra = s[a]?.querySelector("img")?.getBoundingClientRect(), rb = s[b]?.querySelector("img")?.getBoundingClientRect();
    if (ra && rb) cambio.current = { a, b, ra, rb };
    son.pasos(4, 0.11);
    const y = [...o];
    [y[a], y[b]] = [y[b], y[a]];
    setSel(null);
    setMalas(false);
    setDice(null);
    guarda({ ...x, o: y });
    di(tf("{0} y {1} cambiaron de lugar", nombre(m.gente[o[a]]), nombre(m.gente[o[b]])));
  };
  const lista = (antes: { k: number; puntos: number }) => {
    setVista(antes.k);
    setSel(null);
    setDice(null);
    suena.bien(4 + antes.k);
    vuela(`+${e.puntos - antes.puntos}`, fila.current, "mn-mucho");
    di(t("¡Todos en su lugar!"));
  };
  const revisa = () => {
    if (parada || doble()) return;
    const antes = { k: e.k, puntos: e.puntos };
    if (!juega({ o })) return suena.no(), setDice(t("Así ya lo probaste"));
    if (e.k > antes.k) return lista(antes);
    const falla = m.pistas.filter((p) => !cumple(o, p)), no = falla.length;
    // se remueven los de las pistas que no se cumplen (en Difícil, todos: no se dice cuáles)
    const molestos = new Set(e.nivel === "dificil" ? m.gente.map((_, i) => i) : falla.flatMap((p) => (p.b === undefined ? [p.a] : [p.a, p.b])));
    caras().forEach((el, s) => {
      if (!molestos.has(o[s])) return;
      const g = s % 2 ? 1 : -1;
      anima(el.querySelector("img"), [{ rotate: "0deg", translate: "0 0" }, { rotate: `${g * 13}deg`, translate: `${g * 5}px -7px` }, { rotate: `${-g * 11}deg`, translate: `${-g * 5}px 2px` }, { rotate: `${g * 9}deg`, translate: `${g * 4}px -4px` }, { rotate: `${-g * 5}deg`, translate: "0 2px" }, { rotate: "0deg", translate: "0 0" }], { duration: 760, delay: s * 45 });
    });
    son.incomodo();
    const y = e.nivel === "dificil" ? t("Así todavía no: algo no cuadra") : no === 1 ? t("Hay una pista que no se cumple") : tf("Hay {0} pistas que no se cumplen", no);
    suena.no();
    setMalas(e.nivel !== "dificil");
    setDice(y);
    di(y);
  };
  useEffect(() => ponPista(!acabo && vista === null ? () => {
    const antes = { k: e.k, puntos: e.puntos }, dados = m.dados.filter(Boolean).length;
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    setSel(null);
    if (e.k > antes.k) return lista(antes);
    const s = m.dados.findIndex((d, i) => d && o[i] !== m.sol[i]);
    guarda({ ...x, o: conDados(m, o) });
    if (m.dados.filter(Boolean).length > dados) di(tf("{0} ya está en su lugar", nombre(m.gente[m.sol[s < 0 ? m.dados.lastIndexOf(true) : s]])));
  } : null));
  // tocar a uno y luego a otro, o llevarlo con el dedo: es lo mismo
  const asiento = (px: number) => { const r = fila.current!.getBoundingClientRect(); return Math.max(0, Math.min(n - 1, Math.floor(((px - r.left) / r.width) * n))); };
  const baja = (ev: PointerEvent, s: number) => {
    if (parada || (dedo.current && !ev.isPrimary) || m.dados[s]) return;
    agarra(fila.current!, ev.pointerId);
    dedo.current = { id: ev.pointerId, s, x0: ev.clientX, antes: sel };
    setSel(s);
    suena.toca();
  };
  const mueve = (ev: PointerEvent) => dedo.current?.id === ev.pointerId && Math.abs(ev.clientX - dedo.current.x0) > 8 && setJala({ s: dedo.current.s, x: ev.clientX - dedo.current.x0 });
  const suelta = (ev: PointerEvent) => {
    const d = dedo.current;
    // otro dedo que se levanta no suelta lo que lleva este
    if (!d || d.id !== ev.pointerId) return;
    dedo.current = null;
    tocado.current = ev.timeStamp;
    setJala(null);
    if (parada) return;
    const a = ev.type === "pointercancel" || Math.abs(ev.clientX - d.x0) <= 8 ? d.s : asiento(ev.clientX);
    if (a !== d.s) return m.dados[a] ? setSel(null) : cambia(d.s, a);
    if (d.antes === d.s) setSel(null);
    else if (d.antes !== null) cambia(d.antes, d.s);
  };
  useTeclas(parada, { tecla: (q) => (q === "Enter" && !(document.activeElement as HTMLElement | null)?.closest(".mn-silla,.mn-indicios") ? (revisa(), true) : undefined) });
  return (
    <div className="mn-banquete" data-gente={n} data-hecha={m.hecha || undefined} data-fin={e.fin === 1 || undefined} onPointerUp={() => vista !== null && !acabo && performance.now() - desde.current > 700 && sigue()}>
      <div className="mn-indicios" ref={indicios}>
        <ol className="mn-cuenta" aria-label={tf("Mesa {0} de {1}", k + 1, e.mesas.length)}>{e.mesas.map((y, i) => <li key={i} data-si={y.hecha || undefined} data-va={i === k || undefined} />)}</ol>
        {e.fin === 1 ? <GranBanquete mesas={e.mesas.slice(0, -1)} /> : <ul data-no-traducir>
          {m.pistas.map((p, i) => {
            const si = m.hecha || (viva && cumple(o, p)), no = !m.hecha && malas && !cumple(o, p);
            return <li key={i}><button type="button" disabled={parada} aria-pressed={x.usadas.includes(i)} data-si={si || undefined} data-no={no || undefined} onClick={() => (suena.toca(), guarda({ ...x, o, usadas: x.usadas.includes(i) ? x.usadas.filter((y) => y !== i) : [...x.usadas, i] }))}><i>{si ? <Check aria-label={t("Se cumple")} /> : no ? <X aria-label={t("No se cumple")} /> : null}</i>{dicePista(m, p)}</button></li>;
          })}
        </ul>}
      </div>
      <div className="mn-sala">
        <p className="mn-lados" aria-hidden="true"><span>← Izquierda</span>{abajo > 0 && <span className="mn-escondidas">{abajo === 1 ? t("Hay una pista más abajo") : tf("Hay {0} pistas más abajo", abajo)} <ChevronDown /></span>}<span>Derecha →</span></p>
        <div className="mn-sillas" ref={fila} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={suelta} style={{ "--n": n } as React.CSSProperties} role="group" aria-label={t("La mesa, de izquierda a derecha")}>
          {o.map((g, s) => (
            <button key={s} type="button" className="mn-silla" disabled={parada} aria-pressed={sel === s} data-dado={m.dados[s] || undefined} data-jala={jala?.s === s || undefined} style={{ "--i": s, translate: jala?.s === s ? `${jala.x}px -10px` : undefined } as React.CSSProperties}
              onPointerDown={(ev) => baja(ev, s)} onClick={(ev) => ev.detail === 0 && ev.timeStamp - tocado.current > 700 && (sel === null || sel === s ? setSel(sel === s ? null : s) : cambia(sel, s))} aria-label={tf("Asiento {0}: {1}", s + 1, nombre(m.gente[g]))} data-testid={`silla-${s}`}>
              <img src={cara(m.gente[g])} alt="" draggable={false} /><b data-no-traducir>{nombre(m.gente[g])}</b>{m.dados[s] && <Lock aria-hidden="true" />}
            </button>
          ))}
        </div>
        <img className="mn-mesa" src="/arte-juegos/v1/mente/mesa.webp" alt="" />
        {m.hecha && <Brindis key={k} n={n} />}
      </div>
      <div className="mn-abajo">
        <div className="mn-estado mn-dice"><p aria-live="polite">{dice ?? (m.hecha ? t("¡Todos en su lugar!") : sel !== null ? tf("¿Con quién cambia {0}?", nombre(m.gente[o[sel]])) : <><MoveHorizontal aria-hidden="true" /> {t("Toca a uno y luego a otro para cambiarlos")}</>)}</p></div>
        <div className="mn-mandos"><button type="button" className="mn-si" onClick={revisa} disabled={parada} data-testid="asientos-revisar">¡A la mesa!</button></div>
      </div>
    </div>
  );
}
/** Al final llegan los de las otras mesas, unos por un lado y otros por el otro, y se lee el versículo. */
function GranBanquete({ mesas }: { mesas: Mesa[] }) {
  const v = citaDe("Mateo 8:11");
  return (
    <div className="as-gran" data-no-traducir>
      {v && <blockquote className="mn-carta">{t(v.t)}<small>{t(v.ref)}</small></blockquote>}
      {mesas.map((y, j) => (
        <div key={j} className="as-fila" style={{ "--n": y.sol.length } as React.CSSProperties}>
          {y.sol.map((g, s) => <img key={s} src={cara(y.gente[g])} alt="" style={{ "--d": `${j * 0.25 + Math.min(s, y.sol.length - 1 - s) * 0.14}s`, "--g": s < y.sol.length / 2 ? -1 : 1 } as React.CSSProperties} />)}
          <Brindis n={y.sol.length} />
        </div>
      ))}
    </div>
  );
}
/** Cómo están sentados al empezar: como salieron, si por casualidad no es la respuesta. */
const empieza = (m: Mesa) => { const o = m.gente.map((_, i) => i); return o.every((g, s) => g === m.sol[s]) ? [...o.slice(1), o[0]] : o; };
/** El mismo orden, con los que ya dio una pista en su asiento. */
function conDados(m: Mesa, o: number[]): number[] {
  const y = [...o];
  m.dados.forEach((d, s) => {
    if (!d || y[s] === m.sol[s]) return;
    const a = y.indexOf(m.sol[s]);
    [y[a], y[s]] = [y[s], y[a]];
  });
  return y;
}
