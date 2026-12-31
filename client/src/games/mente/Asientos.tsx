/** Los asientos del banquete: con las pistas se sabe quién va en cada lugar. Las reglas están en shared/mente/asientos.ts. */
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Check, ChevronDown, Lock, MoveHorizontal, X } from "lucide-react";
import { ASIENTOS, cumple, type EstadoAsientos, type Mesa, type PistaDeMesa } from "@shared/mente/asientos";
import { NARRADORES } from "@shared/mesa/caminos";
import { idiomaActual, t, tf } from "@/idioma/contexto";
import { agarra, quieto, useDoble, useEscondidos, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-2.css";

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

export default function Asientos({ e, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoAsientos>) {
  /** La mesa recién completa se queda un momento a la vista. */
  const [vista, setVista] = useState<number | null>(null), [sel, setSel] = useState<number | null>(null), [dice, setDice] = useState<string | null>(null), [malas, setMalas] = useState(false), [jala, setJala] = useState<{ s: number; x: number } | null>(null);
  const fila = useRef<HTMLDivElement>(null), dedo = useRef<{ id: number; s: number; x0: number; antes: number | null } | null>(null), tocado = useRef(-1e4), doble = useDoble();
  const acabo = e.fin !== null, k = Math.min(vista ?? e.k, e.mesas.length - 1), m = e.mesas[k], n = m.gente.length, parada = quieta || vista !== null;
  const x: Extra = extra?.k === k ? extra : { k, o: empieza(m), usadas: [] }, o = m.hecha || (acabo && e.fin !== 1) ? m.sol : conDados(m, x.o);
  const viva = e.nivel === "facil" && !m.hecha, indicios = useRef<HTMLDivElement>(null), abajo = useEscondidos(indicios);
  // cada mesa se empieza a leer por su primera pista
  useEffect(() => { indicios.current?.scrollTo(0, 0); }, [k]);
  useEffect(() => {
    if (vista === null || acabo) return;
    const y = setTimeout(() => (setVista(null), setSel(null), setMalas(false)), quieto() ? 900 : 2000);
    return () => clearTimeout(y);
  }, [vista, acabo]);
  useEffect(() => {
    if (!dice) return;
    const y = setTimeout(() => setDice(null), 3200);
    return () => clearTimeout(y);
  }, [dice]);
  const cambia = (a: number, b: number) => {
    if (a === b || m.dados[a] || m.dados[b]) return suena.no();
    const y = [...o];
    [y[a], y[b]] = [y[b], y[a]];
    setSel(null);
    setMalas(false);
    setDice(null);
    suena.piedra();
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
    const no = m.pistas.filter((p) => !cumple(o, p)).length;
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
    <div className="mn-banquete" data-gente={n} data-hecha={m.hecha || undefined}>
      <div className="mn-indicios" ref={indicios}>
        <ol className="mn-cuenta" aria-label={tf("Mesa {0} de {1}", k + 1, e.mesas.length)}>{e.mesas.map((y, i) => <li key={i} data-si={y.hecha || undefined} data-va={i === k || undefined} />)}</ol>
        <ul data-no-traducir>
          {m.pistas.map((p, i) => {
            const si = m.hecha || (viva && cumple(o, p)), no = !m.hecha && malas && !cumple(o, p);
            return <li key={i}><button type="button" disabled={parada} aria-pressed={x.usadas.includes(i)} data-si={si || undefined} data-no={no || undefined} onClick={() => (suena.toca(), guarda({ ...x, o, usadas: x.usadas.includes(i) ? x.usadas.filter((y) => y !== i) : [...x.usadas, i] }))}><i>{si ? <Check aria-label={t("Se cumple")} /> : no ? <X aria-label={t("No se cumple")} /> : null}</i>{dicePista(m, p)}</button></li>;
          })}
        </ul>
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
      </div>
      <div className="mn-abajo">
        <div className="mn-estado mn-dice"><p aria-live="polite">{dice ?? (m.hecha ? t("¡Todos en su lugar!") : sel !== null ? tf("¿Con quién cambia {0}?", nombre(m.gente[o[sel]])) : <><MoveHorizontal aria-hidden="true" /> {t("Toca a uno y luego a otro para cambiarlos")}</>)}</p></div>
        <div className="mn-mandos"><button type="button" className="mn-si" onClick={revisa} disabled={parada} data-testid="asientos-revisar">¡A la mesa!</button></div>
      </div>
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
