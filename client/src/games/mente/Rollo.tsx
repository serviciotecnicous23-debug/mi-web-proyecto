/** El rollo de Baruc: los pedazos de un versículo, en su orden. Las reglas están en shared/mente/rollo.ts. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ROLLO, type EstadoRollo } from "@shared/mente/rollo";
import { t, tf } from "@/idioma/contexto";
import { ORO, anillo, brasas, chispas, chispasDe, hojas } from "@/games/chispa";
import { pum, son, useLuego, vuelaFicha } from "./letras1-comun";
import { Errores, quieto } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-letras1.css";

export const motor = ROLLO;

export default function Rollo({ e, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoRollo>) {
  const pliego = useRef<HTMLDivElement>(null), [mal, setMal] = useState<{ i: number; n: number } | null>(null);
  /** El versículo cuya cita se acaba de contestar se queda un momento a la vista. */
  const [visto, setVisto] = useState<number | null>(null);
  /** Desde cuándo se puede contestar la cita: sale donde estaba el último pedazo, y un segundo toque la contestaría. */
  const listas = useRef(0);
  const acabo = e.fin !== null, k = Math.min(visto ?? e.k, e.versos.length - 1), v = e.versos[k], entero = v.puestos === v.trozos.length, parada = quieta || visto !== null;
  const luego = useLuego(), puesta = useRef(0), hoja = useRef<HTMLDivElement>(null);
  /** El pedazo que viene volando (se escribe cuando llega) y, al terminar, el rollo entero desenrollado. */
  const [llega, setLlega] = useState<string | null>(null), [desenrollado, setDesenrollado] = useState(false);
  useEffect(() => {
    if (e.fin !== 1) return setDesenrollado(false);
    if (quieto()) return setDesenrollado(true);
    luego(1300, () => (setDesenrollado(true), son.rueda()));
    e.versos.forEach((_, i) => luego(1800 + i * 450, () => son.cose(i * 2)));
    luego(3300, () => {
      son.campana(4);
      const r = pliego.current?.getBoundingClientRect();
      if (r) (hojas(r.left + r.width / 2, r.top + 10, { n: 30, ancho: r.width, colores: [...ORO, "#fff6dc", "#e8a33a"] }), chispasDe(pliego.current, { n: 44, fuerza: 1.1 }));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [e.fin]);
  useEffect(() => {
    if (visto === null || acabo) return;
    const x = setTimeout(() => setVisto(null), quieto() ? 1200 : 2600);
    return () => clearTimeout(x);
  }, [visto, acabo]);
  useEffect(() => {
    if (!mal) return;
    const x = setTimeout(() => setMal(null), 900);
    return () => clearTimeout(x);
  }, [mal]);

  const boton = (i: number) => hoja.current?.querySelector<HTMLElement>(`[data-testid="rollo-pedazo-${i}"]`);
  const trozo = (n: number) => pliego.current?.querySelector<HTMLElement>(`[data-n="${n}"]`);
  /** Dos pedazos quedan cosidos: una costura de luz en la unión. Con el último, todas las costuras se encienden y el rollo se estira. */
  const cose = (n: number, ultimo: boolean) => {
    const x = trozo(n), r = x?.getClientRects()[0];
    son.toc(n);
    son.cose(n);
    pum(pliego.current, 1.022, 280);
    if (r) {
      chispas(r.left, r.top + r.height / 2, { n: 10, fuerza: 0.5 });
      if (n) {
        const c = document.createElement("i");
        c.className = "mn-l1-costura";
        c.setAttribute("aria-hidden", "true");
        Object.assign(c.style, { left: `${r.left - 3}px`, top: `${r.top - 4}px`, height: `${r.height + 8}px` });
        document.querySelector(".mn")?.append(c);
        c.animate([{ scale: "1 0", opacity: 1 }, { scale: "1.6 1.15", opacity: 1, offset: 0.3 }, { scale: "1 1", opacity: 1, offset: 0.65 }, { scale: ".3 1", opacity: 0 }], { duration: 620, fill: "both" }).onfinish = () => c.remove();
      }
    }
    if (!ultimo) return;
    luego(180, () => {
      suena.bien(5);
      pliego.current?.animate([{ scale: "1 1" }, { scale: ".9 1.04", offset: 0.22 }, { scale: ".9 1.04", offset: 0.32 }, { scale: "1.05 .97", offset: 0.6 }, { scale: "1 1" }], { duration: 760, easing: "ease-in-out" });
      pliego.current?.querySelectorAll("p span").forEach((y, k) => y.animate([{ backgroundColor: "#ffd66b00" }, { backgroundColor: "#ffd66bd9", textShadow: "0 0 12px #fff", offset: 0.35 }, { backgroundColor: "#ffd66b00" }], { duration: 700, delay: k * 90 }));
      const b = pliego.current?.getBoundingClientRect();
      if (b) (brasas(b.left + b.width / 2, b.bottom, { n: 18, ancho: b.width * 0.8, fuerza: 1.6 }), anillo(b.left + b.width / 2, b.top + b.height / 2, 190));
    });
    luego(520, son.rueda);
  };
  /** El pedazo bueno sale de su lugar, vuela hasta el rollo y se escribe al llegar. */
  const viaja = (de: DOMRect | undefined, texto: string, n: number) => {
    const k_ = `${k}-${n}`, ultimo = v.puestos === v.trozos.length;
    if (quieto() || !de) return cose(n, ultimo);
    setLlega(k_);
    son.traza(n * 2);
    requestAnimationFrame(() => {
      const r = trozo(n)?.getClientRects()[0];
      const hasta = r && new DOMRect(r.left + r.width / 2 - de.width / 2, r.top + r.height / 2 - de.height / 2, de.width, de.height);
      vuelaFicha(texto, "mn-l1-trozo", de, hasta, { ms: 400, arco: n % 3 === 1 ? 110 : 60, giro: n % 3 === 2 ? 360 : n % 3 ? -9 : 9, al: () => (setLlega((x) => (x === k_ ? null : x)), cose(n, ultimo)) });
    });
  };
  /** El que no va: sube hacia el rollo, se chamusca por el borde y vuelve a caer en su sitio. */
  const chamusca = (i: number) => {
    const b = boton(i), de = b?.getBoundingClientRect(), a = pliego.current?.getBoundingClientRect();
    son.chamusco();
    if (quieto() || !b || !de || !a) return;
    const sube = Math.min(0, a.bottom - de.top - 8), lado = (a.left + a.width / 2 - de.left - de.width / 2) * 0.5;
    b.animate([
      { translate: "0 0", scale: "1", filter: "none" },
      { translate: `${lado}px ${sube}px`, scale: "1.12", filter: "none", offset: 0.24 },
      { translate: `${lado}px ${sube - 4}px`, scale: "1.12", filter: "sepia(1) saturate(4) hue-rotate(-22deg) brightness(.75)", offset: 0.4 },
      { translate: `${lado - 6}px ${sube}px`, scale: "1.1", filter: "sepia(1) saturate(4) hue-rotate(-22deg) brightness(.7)", offset: 0.5 },
      { translate: "4px 5px", scale: "1.04 .9", filter: "sepia(.7) brightness(.85)", offset: 0.72 },
      { translate: "-4px 0", offset: 0.82 },
      { translate: "2px 0", offset: 0.91 },
      { translate: "0 0", scale: "1", filter: "none" },
    ], { duration: 820, easing: "ease-in-out" });
    luego(230, () => {
      const r = b.getBoundingClientRect();
      brasas(r.left + r.width / 2, r.top + 4, { n: 10, ancho: r.width, colores: ["#ff8a1f", "#ff5a1f", "#ffd66b"] });
      chispas(r.right - 6, r.top + 6, { n: 8, fuerza: 0.5, colores: ["#ff8a1f", "#ff5a1f", "#5a2a10"] });
    });
  };
  const pon = (i: number) => {
    if (parada) return;
    const antes = e.puntos, fallas = e.fallas, ya = v.malos.includes(i), de = boton(i)?.getBoundingClientRect(), n = v.puestos;
    if (!ya && !juega({ i })) return;
    // el que ya se probó en este lugar vuelve a temblar, pero no se cuenta otra vez
    if (ya || e.fallas > fallas) {
      suena.no();
      chamusca(i);
      setMal({ i, n: Date.now() });
      return di(t("Ese pedazo no va ahí"));
    }
    if (v.puestos === v.trozos.length) ((listas.current = performance.now() + 500), di(v.t));
    viaja(de, v.pedazos[i].t, n);
    vuela(`+${e.puntos - antes}`, pliego.current, v.puestos === v.trozos.length ? "mn-mucho" : "");
  };
  const cita = (c: number) => {
    if (parada || performance.now() < listas.current) return;
    const antes = e.puntos;
    if (!juega({ c })) return;
    if (v.citas[c] === v.ref) (suena.bien(3), vuela(`+${e.puntos - antes}`, pliego.current));
    else suena.no();
    di(tf("Es de {0}", v.ref));
    puesta.current = performance.now();
    setVisto(e.versos.indexOf(v));
    // la cita cae en el rollo como un sello
    luego(quieto() ? 0 : 330, () => {
      son.sello();
      const r = pliego.current?.querySelector("cite")?.getBoundingClientRect();
      if (r) (chispas(r.left + r.width / 2, r.top + r.height / 2, { n: 22, fuerza: 0.8 }), pum(pliego.current, 1.02, 240));
    });
  };
  useEffect(() => ponPista(!entero && !acabo && visto === null ? () => {
    const n = v.puestos, texto = v.trozos[n], i = v.pedazos.findIndex((p) => !p.usado && p.t === texto), de = boton(i)?.getBoundingClientRect();
    if (!juega({ p: 1 })) return;
    listas.current = performance.now() + 500;
    suena.ayuda();
    viaja(de, texto, n);
  } : null));
  return (
    <div className="mn-rollo" ref={hoja} data-fin={e.fin ?? undefined} onPointerDown={() => visto !== null && !acabo && performance.now() - puesta.current > 800 && setVisto(null)}>
      <div className="mn-estado"><ol className="mn-cuenta" aria-label={tf("Versículo {0} de {1}", k + 1, e.versos.length)}>{e.versos.map((x, i) => <li key={i} data-si={x.cita !== null || undefined} data-va={i === k || undefined} />)}</ol><Errores van={Math.min(e.fallas, e.errores)} de={e.errores} /></div>
      {desenrollado ? (
        <div className="mn-pliego mn-l1-todo" ref={pliego} data-entero data-no-traducir>
          {e.versos.map((x, i) => <div key={i} style={{ "--i": i } as CSSProperties}><p>{x.t}</p><cite>{x.ref}</cite></div>)}
        </div>
      ) : (
        <div className="mn-pliego" ref={pliego} data-entero={entero || undefined} data-no-traducir aria-live="polite">
          <p>
            {v.trozos.slice(0, v.puestos).map((x, i) => <span key={`${k}-${i}`} data-n={i} data-viene={llega === `${k}-${i}` || undefined} data-ultimo={(i === v.puestos - 1 && !entero) || undefined}>{x} </span>)}
            {!entero && (acabo ? <span data-falto>{v.trozos.slice(v.puestos).join(" ")}</span> : <i aria-hidden="true" />)}
          </p>
          {(v.cita !== null || (acabo && e.fin !== 1)) && <cite key={`c${k}`}>{v.ref}</cite>}
          {!v.puestos && !acabo && <small>{t("Toca el pedazo con el que empieza")}</small>}
        </div>
      )}
      {desenrollado ? null : entero ? (
        <div className="mn-citas" role="group" aria-labelledby="mn-donde">
          <p id="mn-donde">¿De dónde es?</p>
          {v.citas.map((x, i) => <button key={x} type="button" disabled={parada || v.cita !== null} data-bien={(v.cita !== null && x === v.ref) || undefined} data-mal={(v.cita === i && x !== v.ref) || undefined} onClick={() => cita(i)} data-testid={`rollo-cita-${i}`} data-no-traducir>{x}</button>)}
        </div>
      ) : (
        <ul className="mn-pedazos" data-muchos={v.pedazos.length > 8 || undefined} aria-label={t("Los pedazos del versículo")} data-no-traducir>
          {v.pedazos.map((x, i) => <li key={`${k}-${i}`}><button type="button" disabled={parada || x.usado} data-usado={x.usado || undefined} data-mal={mal?.i === i || undefined} data-quemado={v.malos.includes(i) || undefined} onClick={() => pon(i)} style={{ "--g": `${((i * 47) % 5) - 2}deg` } as CSSProperties} data-testid={`rollo-pedazo-${i}`}>{x.t}</button></li>)}
        </ul>
      )}
    </div>
  );
}
