/** Los nueve frutos: cada uno una vez por fila, por columna y por huerto. Las reglas están en shared/mente/frutos.ts. */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Eraser, Pencil } from "lucide-react";
import { lenguaDeOpciones } from "@shared/mente/base";
import { FRUTOS, FRUTOS_JUEGO, vecinasDe, yaProbado, type EstadoFrutos } from "@shared/mente/frutos";
import { versosDe } from "@shared/mente/versos";
import { idiomaActual, t, tf } from "@/idioma/contexto";
import { anillo, centro, chispas, hojas, quieto } from "@/games/chispa";
import { anima, son, suelto, useLuego } from "./demas1";
import { Papelito, useLado, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-demas1.css";

export const motor = FRUTOS_JUEGO;
const arte = (f: number) => `/arte-juegos/v1/mente/fruto-${FRUTOS[f].id}.webp`;
/** «Paz» y «Fe» también son nombres de persona, y el traductor no toca los nombres: esos dos van escritos aquí. */
const PROPIOS: Record<string, Record<string, string>> = { paz: { en: "Peace", pt: "Paz", fr: "Paix", it: "Pace", de: "Friede", ht: "Lapè" }, fe: { en: "Faith", pt: "Fé", fr: "Foi", it: "Fede", de: "Glaube", ht: "Lafwa" } };
const entero = (f: number) => PROPIOS[FRUTOS[f].id]?.[idiomaActual().codigo] ?? t(FRUTOS[f].nombre);
/** El nombre, con el lugar por donde se parte si no cabe (en las siete lenguas). */
const nombre = (f: number) => entero(f).replace(/(dumbre|suffering|midade|nidade?|ran[cç][ae]|ranza|planza|ness|keit|herrschung|nimità|nité)$/, "\u00AD$1");
const VERDES = ["#7fae3d", "#4f8a34", "#b9d46a"];
/** Qué rama, qué fila, qué columna y qué huerto se acaban de llenar con la casilla `i`. */
const llenas = (e: EstadoFrutos, i: number) => {
  const x = i % e.n, y = Math.floor(i / e.n), en = (k: number) => [k % e.n, Math.floor(k / e.n)];
  const grupos = [(k: number) => en(k)[1] === y, (k: number) => en(k)[0] === x, (k: number) => Math.floor(en(k)[0] / e.w) === Math.floor(x / e.w) && Math.floor(en(k)[1] / e.h) === Math.floor(y / e.h)];
  return [...new Set(grupos.flatMap((g) => { const u = e.sol.map((_, k) => k).filter(g); return u.every((k) => e.puestas[k]) ? u : []; }))];
};
/** La rama sale por arriba, por la izquierda o por la derecha, según la casilla. */
const RAMAS = ["M50 -2 C50 10 46 18 50 30", "M-2 12 C18 8 36 12 50 28", "M102 12 C82 8 64 12 50 28"];

export default function Frutos({ e, inicio, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoFrutos>) {
  const [caja, lado] = useLado(e.n, e.n, 62, 18), tablero = useRef<HTMLDivElement>(null), acabo = e.fin !== null;
  /** Lo apuntado con el lápiz en cada casilla: un bit por fruto. */
  const notas: Record<number, number> = extra?.notas ?? {};
  const [c, setC] = useState<number | null>(null), [lapiz, setLapiz] = useState(false), [mal, setMal] = useState<{ c: number; v: number } | null>(null), [verso, setVerso] = useState<number | null>(null);
  const cerca = c === null ? [] : vecinasDe(e.n, e.w, e.h)[c], mira = c === null ? 0 : e.puestas[c];
  const quedan = (v: number) => e.sol.filter((x, i) => x === v && !e.puestas[i]).length;
  const luego = useLuego(), pend = useRef<{ i: number; completo: boolean; fin: boolean } | null>(null), fallo = useRef<{ c: number; v: number } | null>(null);
  useLayoutEffect(() => {
    const p = pend.current, m = fallo.current;
    pend.current = fallo.current = null;
    if (p) {
      brote(p.i);
      const u = llenas(e, p.i), v = e.sol[p.i];
      if (u.length) luego(430, () => ola(u, p.i));
      if (p.completo) luego(u.length ? 900 : 450, () => fruta(v));
      if (p.fin) luego(1000, cosecha);
    }
    if (m) choca(m.c, m.v);
  });
  useEffect(() => {
    if (!mal) return;
    const x = setTimeout(() => setMal(null), 950);
    return () => clearTimeout(x);
  }, [mal]);
  useEffect(() => {
    if (verso === null || acabo) return;
    const x = setTimeout(() => setVerso(null), 6500);
    return () => clearTimeout(x);
  }, [verso, acabo]);
  const donde = (i: number) => tablero.current?.children[i];
  const dibujo = (i: number) => donde(i)?.querySelector(":scope > img");
  /** El fruto brota: sale la rama, se abre la hoja y el fruto se mece, se suelta y rebota. */
  const brote = (i: number) => {
    const casa = donde(i), img = dibujo(i), via = (i + e.suyas) % 3;
    if (!casa || !img || quieto()) return;
    const rama = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    rama.setAttribute("viewBox", "0 0 100 100");
    rama.setAttribute("class", "fr-rama");
    rama.setAttribute("aria-hidden", "true");
    rama.innerHTML = `<path class="fr-palo" pathLength="1" d="${RAMAS[via]}"/><g transform="translate(${via === 2 ? 68 : 32} 13) rotate(${via === 2 ? 32 : -32})"><path class="fr-hoja" d="M0 0C8 -12 24 -10 30 0C24 10 8 12 0 0Z" transform="translate(-15 0)"/></g>`;
    casa.append(rama);
    luego(950, () => rama.remove());
    const lado = [0, -1, 1][via];
    img.animate([
      { transform: `translate(${lado * 20}%,-34%) scale(.12)`, borderRadius: "50%" },
      { transform: `translate(${lado * 8}%,-24%) scale(.55) rotate(${lado ? lado * 16 : 14}deg)`, borderRadius: "50%", offset: 0.34 },
      { transform: `translate(0,-20%) scale(.72) rotate(${lado ? -lado * 12 : -12}deg)`, borderRadius: "46%", offset: 0.55, easing: "cubic-bezier(.5,0,.9,.6)" },
      { transform: "translate(0,9%) scale(1.14,.76)", borderRadius: "20%", offset: 0.74, easing: "ease-out" },
      { transform: "translate(0,-8%) scale(.95,1.06)", borderRadius: "8%", offset: 0.87, easing: "ease-in" },
      { transform: "none", borderRadius: "0%" },
    ], { duration: 640, easing: "ease-in-out" });
    luego(470, () => hojas(...centro(casa), { n: 4, fuerza: 0.45, ancho: lado ? 20 : 30, colores: VERDES }));
  };
  /** Fila, columna o huerto llenos: una ola que sale de la casilla que se acaba de poner, con su escala de notas. */
  const ola = (u: number[], i: number) => {
    const lejos = (k: number) => Math.abs((k % e.n) - (i % e.n)) + Math.abs(Math.floor(k / e.n) - Math.floor(i / e.n));
    const pasos = [...new Set(u.map(lejos))].sort((a, b) => a - b);
    for (const k of u) {
      const d = pasos.indexOf(lejos(k)) * 70, cual = k % 2 ? 1 : -1;
      anima(dibujo(k), [{ transform: "none" }, { transform: `translateY(-24%) rotate(${cual * 13}deg) scale(1.24)`, borderRadius: "50%", offset: 0.4 }, { transform: `translateY(4%) scale(1.08,.88) rotate(${-cual * 3}deg)`, offset: 0.75 }, { transform: "none" }], { duration: 480, delay: d });
      anima(donde(k), [{ outline: "5px solid #7fae3d00", outlineOffset: "-5px" }, { outline: "5px solid #8cc63f", outlineOffset: "-5px", offset: 0.35 }, { outline: "5px solid #7fae3d00", outlineOffset: "-5px" }], { duration: 700, delay: d });
    }
    pasos.forEach((_, n) => son.ola(n, n * 0.07));
    const fin = u.filter((k) => lejos(k) === pasos.at(-1))[0];
    luego(pasos.length * 70 + 120, () => donde(fin) && hojas(...centro(donde(fin)!), { n: 7, fuerza: 0.7, ancho: 40, colores: VERDES }));
  };
  /** Un fruto entero: sus casillas saltan de una en una, con un anillo dorado, y su cestito abajo da el sí. */
  const fruta = (v: number) => {
    const suyas = e.sol.flatMap((x, k) => (x === v ? [k] : []));
    suyas.forEach((k, n) => {
      anima(dibujo(k), [{ transform: "none" }, { transform: "scale(1.3) rotate(-14deg)", borderRadius: "50%", offset: 0.35 }, { transform: "scale(1.15) rotate(12deg)", borderRadius: "50%", offset: 0.65 }, { transform: "none" }], { duration: 520, delay: n * 85 });
      son.ola(n + 3, n * 0.085);
      luego(n * 85 + 160, () => donde(k) && anillo(...centro(donde(k)!), 30, "#ffd66b"));
    });
    const boton = document.querySelector(`.mn [data-testid="fruto-${v}"]`);
    anima(boton, [{ transform: "none" }, { transform: "scale(1.14) rotate(-3deg)", offset: 0.3 }, { transform: "scale(.94) rotate(2deg)", offset: 0.65 }, { transform: "none" }], { duration: 560, delay: suyas.length * 85 });
  };
  /** No iba: los que ya lo tienen se sacuden, y el fruto de más se suelta de su rama y cae. */
  const choca = (i: number, v: number) => {
    const casa = donde(i), img = dibujo(i);
    if (!casa || !img || quieto()) return;
    for (const k of vecinasDe(e.n, e.w, e.h)[i]) {
      if (e.puestas[k] !== v) continue;
      anima(dibujo(k), [{ transform: "none" }, { transform: "rotate(-16deg) scale(1.16)" }, { transform: "rotate(14deg) scale(1.16)" }, { transform: "rotate(-10deg) scale(1.1)" }, { transform: "rotate(6deg)" }, { transform: "none" }], { duration: 640, delay: 130 });
      anima(donde(k), [{ outline: "4px solid #cf3a1c00", outlineOffset: "-4px" }, { outline: "4px solid #cf3a1c", outlineOffset: "-4px", offset: 0.2 }, { outline: "4px solid #cf3a1c", outlineOffset: "-4px", offset: 0.8 }, { outline: "4px solid #cf3a1c00", outlineOffset: "-4px" }], { duration: 950, delay: 100 });
    }
    img.animate([{ transform: "translateY(-30%) scale(.2)", borderRadius: "50%" }, { transform: "scale(.92)", borderRadius: "30%", offset: 0.35 }, { transform: "rotate(-14deg) scale(.92)", offset: 0.55 }, { transform: "rotate(13deg) scale(.92)", offset: 0.75 }, { transform: "rotate(-8deg) scale(.92)", offset: 0.9 }, { transform: "scale(.92)", borderRadius: "30%" }], { duration: 440 });
    son.caeFruto();
    const r = casa.getBoundingClientRect(), cae = suelto(casa, "fr-vuela", r), lado = i % e.n < e.n / 2 ? 1 : -1;
    if (!cae) return;
    const copia = img.cloneNode(true) as HTMLElement;
    cae.append(copia);
    const suelo = innerHeight - r.top + 40;
    cae.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1, transform: "none", offset: 0.41, easing: "cubic-bezier(.5,-.2,.8,.5)" }, { opacity: 1, transform: `translate(${lado * 46}px,${suelo}px) rotate(${lado * 260}deg) scale(.8)` }], { duration: 1050, fill: "forwards" }).onfinish = () => cae.remove();
    img.animate([{ opacity: 0 }, { opacity: 0 }], { delay: 430, duration: 520 });
  };
  /** El final: todos los frutos saltan de las ramas a la cesta, fruto por fruto. */
  const cosecha = () => {
    const tab = tablero.current, abajo = tab?.closest(".mn-frutos")?.querySelector(".mn-abajo");
    if (!tab || !abajo || quieto()) return;
    const ra = abajo.getBoundingClientRect(), ancho = Math.min(190, ra.width * 0.52), alto = ancho * 0.82;
    const en = { left: ra.left + ra.width / 2 - ancho / 2, top: Math.min(innerHeight - alto - 8, ra.top + ra.height / 2 - alto / 2), width: ancho, height: ancho };
    const cesta = suelto(tab, "fr-cesta", en), borde = suelto(tab, "fr-cesta fr-delante", en), pila = suelto(tab, "fr-pila");
    if (!cesta || !pila || !borde) return;
    cesta.innerHTML = borde.innerHTML = `<img src="/arte-juegos/v1/mente/cesta.webp" alt="">`;
    const guardados: Animation[] = [abajo.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(24px)" }], { duration: 300, fill: "forwards" })];
    for (const c of [cesta, borde]) c.animate([{ transform: "translateY(120%) scale(.6)" }, { transform: "translateY(-8%) scale(1.06)", offset: 0.7 }, { transform: "none" }], { duration: 480, fill: "backwards" });
    const orden = e.sol.map((v, k) => [v, k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), paso = 2000 / orden.length;
    let golpeada = -1e4;
    orden.forEach(([v, k], n) => luego(300 + n * paso, () => {
      const img = dibujo(k);
      if (!img) return;
      const r = img.getBoundingClientRect(), f = suelto(tab, "fr-vuela", r);
      if (!f) return;
      f.append(img.cloneNode(true));
      pila.append(f);
      guardados.push(img.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: "forwards" }));
      // dónde queda en el montón: sale de su número, no del azar
      const tam = Math.min(34, ancho * 0.19), col = ((n * 37) % 100) / 100 - 0.5, alza = (n / orden.length) * alto * 0.34 + ((n * 13) % 9);
      const dx = en.left + ancho / 2 + col * ancho * 0.6 - (r.left + r.width / 2), dy = en.top + alto * 0.52 - alza - (r.top + r.height / 2), s = tam / r.width;
      f.animate([
        { transform: "none", borderRadius: "0%", easing: "ease-out" },
        { transform: `translate(${dx * 0.25}px,${-46 + dy * 0.1}px) scale(1.18) rotate(${col * 120}deg)`, borderRadius: "50%", offset: 0.32, easing: "cubic-bezier(.4,0,.9,.6)" },
        { transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(${col * 300}deg)`, borderRadius: "50%" },
      ], { duration: 620, fill: "forwards" }).onfinish = () => {
        const ya = performance.now();
        if (ya - golpeada < 70) return;
        golpeada = ya;
        son.cesta(v);
        for (const c of [cesta, borde]) c.animate([{ transform: "none" }, { transform: "scale(1.06,.93)" }, { transform: "none" }], { duration: 150 });
      };
    }));
    luego(2750, () => {
      const x = en.left + ancho / 2, y = en.top + alto * 0.25;
      for (const c of [cesta, borde, pila]) c.animate([{ translate: "0 0" }, { translate: "0 -22px", offset: 0.35 }, { translate: "0 3px", offset: 0.7 }, { translate: "0 0" }], { duration: 480 });
      hojas(x, y, { n: 26, fuerza: 1.4, ancho: ancho * 0.8, colores: VERDES });
      chispas(x, y, { n: 30, fuerza: 1.2, arriba: 0.9 });
      anillo(x, y, ancho * 0.9);
      son.brindis();
    });
    // con el cuadro del resultado ya encima, el huerto queda como estaba (para «Ver tablero»)
    luego(4300, () => (guardados.forEach((a) => a.cancel()), cesta.remove(), borde.remove(), pila.remove()));
  };
  // con las flechas, el foco va con la casilla
  useEffect(() => {
    if (c !== null && tablero.current?.contains(document.activeElement)) (tablero.current.children[c] as HTMLElement).focus({ preventScroll: true });
  }, [c]);
  const tras = (i: number, antes: { puntos: number; completos: number }) => {
    const y = { ...notas }, v = e.sol[i];
    pend.current = { i, completo: e.completos.length > antes.completos, fin: e.fin === 1 };
    setMal(null);
    delete y[i];
    for (const k of vecinasDe(e.n, e.w, e.h)[i]) if (y[k]) y[k] &= ~(1 << v);
    guarda({ notas: y });
    if (e.completos.length > antes.completos) {
      setVerso(e.cuales[v - 1]);
      suena.bien(6);
      di(tf("Completaste {0}", entero(e.cuales[v - 1])));
    } else son.brota(Math.max(0, Math.min(e.hilo, 8) - 1));
    if (e.puntos > antes.puntos) vuela(`+${e.puntos - antes.puntos}`, donde(i), e.completos.length > antes.completos ? "mn-mucho" : "");
  };
  const pon = (v: number) => {
    if (quieta) return;
    if (c === null || e.puestas[c]) return vuela(t("Toca primero una casilla vacía"));
    if (lapiz) {
      suena.toca();
      return guarda({ notas: { ...notas, [c]: (notas[c] ?? 0) ^ (1 << v) } });
    }
    const antes = { puntos: e.puntos, completos: e.completos.length }, fallas = e.fallas, ya = yaProbado(e, c, v);
    if (!ya && !juega({ c, v })) return;
    // el que ya se probó en esta casilla vuelve a temblar, pero no se cuenta otra vez
    if (ya || e.fallas > fallas) ((fallo.current = { c, v }), suena.no(), setMal({ c, v }), di(t("Ahí no va")));
    else tras(c, antes);
  };
  const borra = () => {
    if (quieta || c === null || !notas[c]) return;
    const y = { ...notas };
    delete y[c];
    suena.borra();
    guarda({ notas: y });
  };
  useEffect(() => ponPista(!acabo ? () => {
    // en la casilla elegida; si no hay, en la primera vacía
    const i = c !== null && !e.puestas[c] ? c : e.puestas.indexOf(0), antes = { puntos: e.puntos, completos: e.completos.length };
    if (!juega({ p: i })) return;
    setC(i);
    suena.ayuda();
    tras(i, antes);
  } : null));
  useTeclas(quieta, {
    borra,
    tecla(q) {
      const d = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: e.n, ArrowUp: -e.n } as Record<string, number>)[q];
      if (d) {
        const n = (c ?? 0) + (c === null ? 0 : d);
        if (n >= 0 && n < e.sol.length && (Math.abs(d) > 1 || Math.floor(n / e.n) === Math.floor((c ?? 0) / e.n))) setC(n);
        return true;
      }
      if (/^[1-9]$/.test(q) && +q <= e.n) return pon(+q), true;
      if (q === " ") return setLapiz(!lapiz), true;
    },
  });
  const v = verso === null || acabo ? undefined : versosDe(lenguaDeOpciones(inicio))[FRUTOS[verso].v];
  return (
    <div className="mn-frutos">
      <div className="mn-hueco" ref={caja}>
        <div ref={tablero} className="mn-huerto" role="grid" aria-label={t("El huerto")} data-fin={e.fin ?? undefined} style={{ "--lado": `${lado}px`, "--w": e.n } as React.CSSProperties} data-testid="frutos-tablero">
          {e.sol.map((x, i) => {
            const y = e.puestas[i] || (e.fin === 0 ? x : 0), cx = i % e.n, cy = Math.floor(i / e.n);
            return (
              <button key={i} type="button" role="gridcell" tabIndex={i === (c ?? 0) ? 0 : -1} disabled={quieta} onClick={() => (setC(i), suena.toca())}
                data-dada={e.dadas[i] || undefined} data-aqui={i === c || undefined} data-cerca={cerca.includes(i) || undefined} data-igual={(mira > 0 && y === mira) || undefined} data-mal={mal?.c === i || undefined} data-derecha={(cx % e.w === e.w - 1 && cx < e.n - 1) || undefined} data-abajo={(cy % e.h === e.h - 1 && cy < e.n - 1) || undefined} data-falto={(e.fin === 0 && !e.puestas[i]) || undefined}
                style={{ "--i": cx + cy } as React.CSSProperties} aria-label={tf("Fila {0}, columna {1}: {2}", cy + 1, cx + 1, y ? entero(e.cuales[y - 1]) : t("vacía"))}>
                {mal?.c === i ? <img key="mal" src={arte(e.cuales[mal.v - 1])} alt="" /> : y ? <img src={arte(e.cuales[y - 1])} alt="" draggable={false} /> : notas[i] ? <span>{e.cuales.map((f, k) => <i key={f}>{(notas[i] >> (k + 1)) & 1 ? <img src={arte(f)} alt="" /> : null}</i>)}</span> : null}
              </button>
            );
          })}
        </div>
        {/* encima del tablero, para que nada se mueva debajo del dedo; en la mitad donde no se acaba de jugar */}
        {v && verso !== null && <div className="mn-dicho" data-abajo={(c !== null && c < e.sol.length / 2) || undefined} onClick={() => setVerso(null)}><Papelito titulo={entero(verso)} texto={t(v.t)} cita={t(v.ref)} /></div>}
      </div>
      <div className="mn-abajo">
        <div className="mn-mandos">
          <button type="button" aria-pressed={lapiz} onClick={() => (setLapiz(!lapiz), suena.toca())} disabled={quieta} data-testid="frutos-lapiz"><Pencil aria-hidden="true" /> Lápiz</button>
          <button type="button" onClick={borra} disabled={quieta || c === null || !notas[c]}><Eraser aria-hidden="true" /> Borrar</button>
        </div>
        <div className="mn-cesta" role="group" aria-label={t("Los frutos")}>
          {e.cuales.map((f, i) => { const n = quedan(i + 1); return <button key={f} type="button" disabled={quieta || !n} data-igual={mira === i + 1 || undefined} onClick={() => pon(i + 1)} data-testid={`fruto-${i + 1}`}><img src={arte(f)} alt="" /><b data-no-traducir>{nombre(f)}</b><i translate="no">{n}</i></button>; })}
        </div>
      </div>
    </div>
  );
}
