/** La red y las cestas: dieciséis peces que van de a cuatro, según lo que tienen en común. Las reglas están en shared/mente/redes.ts. */
import { useEffect, useRef, useState } from "react";
import { Shuffle, X } from "lucide-react";
import { OPORTUNIDADES, REDES, type EstadoRedes } from "@shared/mente/redes";
import { t, tf } from "@/idioma/contexto";
import { anillo, centro, chispas, quieto } from "@/games/chispa";
import { anima, son, suelto, useLuego } from "./demas1";
import { useSeCorren } from "./mueve";
import { Errores, useDoble, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-2.css";
import "./mente-demas1.css";

export const motor = REDES;
const ARTE = "/arte-juegos/v1/mente/";
/** Las palabras largas van en letra más chica (se parten solo por donde lo dice su guion escondido). */
const largo = (w: string) => { const n = Math.max(...w.split(/[ \u00ad]/).map((x) => x.length)); return n > 7 ? Math.min(n, 12) : undefined; };

/** Para leerla en voz alta, sin los guiones escondidos. */
const dicho = (w: string) => w.replace(/\u00ad/g, "");
const AGUA = ["#dff4ff", "#8fd0f0", "#ffffff"];
/** La red que se echa: nudos y corchos, dibujados. */
const MALLA = (() => {
  let l = "";
  for (let k = -100; k <= 200; k += 13) l += `M${k} 0L${k + 100} 100M${k} 0L${k - 100} 100`;
  const corchos = Array.from({ length: 14 }, (_, i) => `<circle cx="${(50 + 48 * Math.cos((i / 14) * 6.283)).toFixed(1)}" cy="${(50 + 48 * Math.sin((i / 14) * 6.283)).toFixed(1)}" r="3.2"/>`).join("");
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><clipPath id="rd-boca"><ellipse cx="50" cy="50" rx="48" ry="48"/></clipPath><path class="rd-hilo" clip-path="url(#rd-boca)" d="${l}"/><ellipse class="rd-soga" cx="50" cy="50" rx="48" ry="48"/><g class="rd-corchos">${corchos}</g></svg>`;
})();
const caja = (rs: DOMRect[], margen = 12) => {
  const x = Math.min(...rs.map((r) => r.left)) - margen, y = Math.min(...rs.map((r) => r.top)) - margen;
  return { left: x, top: y, width: Math.max(...rs.map((r) => r.right)) + margen - x, height: Math.max(...rs.map((r) => r.bottom)) + margen - y };
};
const salpica = (x: number, y: number, v = 1) => (chispas(x, y, { n: Math.round(12 * v), colores: AGUA, fuerza: 0.55 * v, arriba: 0.9 }), anillo(x, y, 30 * v, "#cfeeff"));

export default function Redes({ e, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoRedes>) {
  const orden: number[] = extra?.orden ?? e.peces.map((_, i) => i), acabo = e.fin !== null, red = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<number[]>([]), [dice, setDice] = useState<string | null>(null), [cursor, setCursor] = useState<number | null>(null);
  const libres = orden.filter((i) => !e.cestas[e.peces[i].c]?.hecha), doble = useDoble();
  useEffect(() => {
    if (!dice) return;
    const x = setTimeout(() => setDice(null), 2400);
    return () => clearTimeout(x);
  }, [dice]);
  const luego = useLuego(), todo = useRef<HTMLDivElement>(null), corta = useRef<() => void>(() => {});
  /** La cesta a la que van los peces que vienen por el aire. */
  const [llega, setLlega] = useState<number | null>(null);
  useSeCorren(red);
  const pez = (i: number) => red.current?.querySelector<HTMLElement>(`[data-id="${i}"]`);
  const pezcaditos = (x: number, y: number, n: number, tono: number, deja: number) => {
    // peces chiquitos que saltan de la cesta y caen al agua de abajo, donde se quedan coleando
    for (let k = 0; k < n; k++) {
      const f = suelto(todo.current, "rd-mini", { left: x - 13, top: y - 8, width: 26, height: 16 });
      if (!f) return;
      f.dataset.tono = String(tono);
      const dx = ((k * 61 + tono * 37) % 260) - 130, baja = Math.max(60, innerHeight - y - 34 - ((k * 29 + tono * 17) % Math.max(60, innerHeight * 0.34))), fx = Math.max(16, Math.min(innerWidth - 16, x + dx)) - x, giro = dx < 0 ? -1 : 1;
      f.animate([
        { transform: `translate(0,0) scale(${giro * 0.4},.4)`, easing: "cubic-bezier(.2,.7,.5,1)" },
        { transform: `translate(${fx * 0.5}px,${-46 - (k % 3) * 12}px) scale(${giro * 1.15},1.15) rotate(${-28}deg)`, offset: 0.34, easing: "cubic-bezier(.5,0,.9,.5)" },
        { transform: `translate(${fx}px,${baja}px) scale(${giro},1) rotate(60deg)` },
      ], { duration: 720, delay: k * 55, fill: "both" });
      luego(k * 55 + 720, () => {
        if (k % 2 === 0) salpica(x + fx, y + baja, 0.7);
        f.animate([{ rotate: "-14deg" }, { rotate: "14deg" }], { duration: 170, iterations: 14, direction: "alternate" });
      });
      luego(deja, () => f.remove());
    }
  };
  /** El final: las cestas se desbordan, una por una. */
  const desborda = () => {
    const cs = [...(todo.current?.querySelectorAll(".mn-cestos li") ?? [])];
    cs.forEach((li, k) => luego(k * 300, () => {
      anima(li, [{ transform: "none" }, { transform: "translateY(-10px) scale(1.04)", offset: 0.35 }, { transform: "translateY(2px) scale(1.02,.94)", offset: 0.7 }, { transform: "none" }], { duration: 420 });
      const [x, y] = centro(li.querySelector("img") ?? li);
      salpica(x, y, 0.9);
      son.salpica(0, 0.8);
      son.cesta(k * 2, 0.06);
      if (!quieto()) pezcaditos(x, y, 6, k, 3600);
    }));
    luego(1500, () => son.brindis(0));
  };
  /** Los cuatro que van juntos: les cae la red, los aprieta y los lleva a su cesta. */
  const alaCesta = (copias: { el: HTMLElement; r: DOMRect }[], c: number) => {
    const capa = suelto(todo.current, "mn-malla rd-capa");
    if (!capa) return setLlega(null);
    const b = caja(copias.map((x) => x.r)), cx = b.left + b.width / 2, cy = b.top + b.height / 2, malla = document.createElement("div");
    for (const { el, r } of copias) {
      Object.assign(el.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: "0" });
      el.removeAttribute("data-testid");
      el.removeAttribute("data-id");
      capa.append(el);
    }
    malla.className = "rd-red";
    malla.innerHTML = MALLA;
    Object.assign(malla.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    capa.append(malla);
    capa.style.transformOrigin = `${cx}px ${cy}px`;
    son.red();
    malla.animate([{ transform: "translateY(-70px) scale(.2) rotate(-40deg)", opacity: 0.4 }, { transform: "scale(1.1) rotate(4deg)", opacity: 1, offset: 0.8 }, { transform: "none" }], { duration: 300, easing: "ease-out" });
    const junto = Math.min(1, 124 / Math.max(b.width, b.height));
    luego(320, () => {
      son.aprieta();
      malla.animate([{ transform: "none" }, { transform: `scale(${Math.max(junto, 120 / b.width)},${Math.max(junto, 104 / b.height)}) rotate(-6deg)` }], { duration: 400, fill: "forwards", easing: "cubic-bezier(.5,0,.3,1.4)" });
      copias.forEach(({ el, r }, k) => {
        const dx = cx - r.left - r.width / 2 + ((k % 2) * 2 - 1) * 16, dy = cy - r.top - r.height / 2 + (Math.floor(k / 2) * 2 - 1) * 12;
        el.style.animation = "none";
        el.animate([{ transform: "none" }, { transform: `translate(${dx}px,${dy}px) scale(.72) rotate(${[-24, 18, 12, -16][k]}deg)` }], { duration: 400, delay: k * 20, fill: "forwards", easing: "ease-in" });
        el.animate([{ rotate: "-9deg" }, { rotate: "9deg" }], { duration: 90, delay: 420, iterations: 12, direction: "alternate" });
      });
    });
    luego(880, () => {
      const img = todo.current?.querySelector(`.mn-cestos li:nth-child(${c + 1}) img`);
      if (!img) return;
      const [x, y] = centro(img), dx = x - cx, dy = y - cy;
      capa.animate([
        { transform: "none", easing: "cubic-bezier(.3,0,.6,1)" },
        { transform: `translate(${dx * 0.4}px,${dy * 0.4 - 50}px) scale(.8) rotate(-14deg)`, offset: 0.4, easing: "cubic-bezier(.4,0,1,.8)" },
        { transform: `translate(${dx}px,${dy}px) scale(.22) rotate(22deg)` },
      ], { duration: 460, fill: "forwards" });
    });
    luego(1340, () => {
      capa.remove();
      setLlega(null);
      const li = todo.current?.querySelector(`.mn-cestos li:nth-child(${c + 1})`);
      anima(li, [{ transform: "scale(1.07,.82)" }, { transform: "scale(.96,1.1)", offset: 0.4 }, { transform: "scale(1.02,.97)", offset: 0.7 }, { transform: "none" }], { duration: 420 });
      if (li) {
        const [x, y] = centro(li.querySelector("img") ?? li);
        salpica(x, y, 1.5);
        pezcaditos(x, y, 2, c, 900);
      }
      son.salpica();
      son.cesta(c, 0.05);
    });
  };
  /** No iban juntos: la red los aprieta, se sacude y se resbalan otra vez al agua. */
  const resbalan = (ids: number[], casi: boolean) => {
    const els = ids.map(pez).filter((x): x is HTMLElement => !!x);
    if (quieto() || els.length !== 4) return;
    const rs = els.map((x) => x.getBoundingClientRect()), b = caja(rs, 14), cx = b.left + b.width / 2, cy = b.top + b.height / 2, malla = suelto(todo.current, "rd-red", b);
    if (!malla) return;
    malla.innerHTML = MALLA;
    const vivas: Animation[] = [];
    corta.current = () => (vivas.forEach((a) => a.cancel()), malla.remove());
    son.red();
    vivas.push(malla.animate([
      { transform: "translateY(-60px) scale(.25)", opacity: 0.4, offset: 0 }, { transform: "scale(1.06)", opacity: 1, offset: 0.2 }, { transform: "scale(.82)", opacity: 1, offset: 0.4 },
      { transform: "scale(.82) rotate(7deg)", offset: 0.48 }, { transform: "scale(.82) rotate(-7deg)", offset: 0.56 }, { transform: "scale(.86) rotate(4deg)", offset: 0.64 }, { transform: "translateY(-90px) scale(1.25) rotate(16deg)", opacity: 0 },
    ], { duration: 1200, fill: "forwards" }));
    els.forEach((el, k) => {
      const dx = (cx - rs[k].left - rs[k].width / 2) * 0.24, dy = (cy - rs[k].top - rs[k].height / 2) * 0.24, g = k % 2 ? 1 : -1;
      vivas.push(el.animate([
        { transform: "none", offset: 0.12 }, { transform: `translate(${dx}px,${dy}px) rotate(${g * 6}deg)`, offset: 0.4 }, { transform: `translate(${dx - 5}px,${dy}px) rotate(${-g * 14}deg)`, offset: 0.48 }, { transform: `translate(${dx + 5}px,${dy}px) rotate(${g * 14}deg)`, offset: 0.56 }, { transform: `translate(${dx}px,${dy}px) rotate(${-g * 9}deg)`, offset: 0.64 },
        { transform: `translate(${-dx * 0.5}px,${-dy * 0.3 + 16}px) rotate(${g * 24}deg) scale(1.04,.9)`, offset: 0.8 }, { transform: `translate(0,-5px) rotate(${-g * 8}deg)`, offset: 0.91 }, { transform: "none" },
      ], { duration: 1150, delay: k * 30 }));
    });
    luego(380, () => malla.isConnected && son.aprieta());
    luego(880, () => malla.isConnected && (son.salpica(0, 0.6), rs.forEach((r, k) => k % 2 === 0 && salpica(r.left + r.width / 2, r.bottom - 6, 0.6))));
    // casi: tres saltan para un lado y uno se hace el distraído (sin decir cuál de los cuatro es)
    if (casi) luego(720, () => {
      for (let k = 0; k < 4 && malla.isConnected; k++) {
        const f = suelto(todo.current, "rd-mini rd-grande", { left: cx - 112 + k * 60, top: cy - 16, width: 46, height: 29 });
        if (!f) return;
        f.dataset.tono = k < 3 ? "1" : "3";
        f.animate(k < 3 ? [{ transform: "translateY(20px) scale(.3)", opacity: 0 }, { transform: "translateY(-34px) rotate(-24deg)", opacity: 1, offset: 0.25 }, { transform: "translateY(0) rotate(12deg)", opacity: 1, offset: 0.45 }, { transform: "translateY(-22px) rotate(-18deg)", opacity: 1, offset: 0.65 }, { transform: "translateY(6px)", opacity: 1, offset: 0.85 }, { transform: "translateY(30px) scale(.4)", opacity: 0 }]
          : [{ transform: "scale(-.3,.3)", opacity: 0 }, { transform: "scale(-1,1)", opacity: 1, offset: 0.25 }, { transform: "translate(8px,6px) scale(-1,1) rotate(8deg)", opacity: 1, offset: 0.7 }, { transform: "translate(70px,18px) scale(-1,1)", opacity: 0 }], { duration: 1500, delay: k * 110, fill: "both" });
        son.salta(k < 3 ? k * 2 : 0);
        luego(1900, () => f.remove());
      }
    });
    luego(1300, () => malla.remove());
  };
  /** Se acabaron las oportunidades: los que quedan en la red se van nadando. */
  const seVan = (copias: { el: HTMLElement; r: DOMRect }[]) => {
    const capa = suelto(todo.current, "mn-malla rd-capa");
    if (!capa) return;
    copias.forEach(({ el, r }, k) => {
      Object.assign(el.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: "0", animation: "none" });
      el.removeAttribute("data-testid");
      el.removeAttribute("data-id");
      capa.append(el);
      // nada hacia el lado que le quede más cerca, sin voltearse (la palabra se sigue leyendo)
      const izq = r.left + r.width / 2 < innerWidth / 2, g = izq ? 1 : -1, lejos = izq ? -r.right - 60 : innerWidth - r.left + 60;
      el.animate([{ transform: "none" }, { transform: `translate(${g * 12}px,6px) rotate(${g * 8}deg)`, offset: 0.2 }, { transform: `translate(${lejos}px,${((k * 23) % 90) - 20}px) rotate(${-g * 10}deg)` }], { duration: 850, delay: 150 + k * 28, fill: "forwards", easing: "cubic-bezier(.5,0,.9,.7)" });
    });
    son.salpica(0.2, 0.7);
    luego(1700, () => capa.remove());
  };
  const toca = (i: number) => {
    if (quieta) return;
    setDice(null);
    corta.current();
    const el = pez(i);
    if (sel.includes(i)) {
      suena.toca();
      anima(el, [{ transform: "none" }, { transform: "translateY(6px) scale(1.05,.9)" }, { transform: "none" }], { duration: 240 });
    } else if (sel.length === 4) suena.no();
    else {
      suena.pasa(sel.length);
      son.salta(sel.length);
      anima(el, [{ transform: "none" }, { transform: "translateY(-17px) rotate(-16deg) scale(1.07)", offset: 0.38 }, { transform: "translateY(3px) rotate(7deg) scale(1.06,.9)", offset: 0.74 }, { transform: "none" }], { duration: 420 });
      if (el && !quieto()) luego(250, () => el.isConnected && salpica(centro(el)[0], el.getBoundingClientRect().bottom - 4, 0.55));
    }
    // sobre lo que haya en ese momento: dos dedos casi a la vez no se pisan
    setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : s.length === 4 ? s : [...s, i]));
  };
  const mal = (casi: boolean) => (suena.no(), corta.current(), resbalan(sel, casi), casi && son.incomodo());
  const echa = () => {
    if (quieta || sel.length !== 4 || doble()) return;
    corta.current();
    const antes = { puntos: e.puntos, hechas: e.cestas.filter((c) => c.hecha).length };
    // las copias se sacan antes: los peces que van se quitan de la red en cuanto cuenta la jugada
    const copia = (i: number) => { const el = pez(i); return el && { el: el.cloneNode(true) as HTMLElement, r: el.getBoundingClientRect() }; };
    const van = quieto() ? [] : sel.map(copia).filter((x) => !!x), quedan = quieto() || e.quedan > 1 ? [] : libres.map(copia).filter((x) => !!x);
    if (!juega({ g: sel })) return mal(false), setDice(t("Esos cuatro ya los echaste juntos"));
    if (e.cestas.filter((c) => c.hecha).length > antes.hechas) {
      const c = e.cestas[e.peces[sel[0]].c];
      vuela(`+${e.puntos - antes.puntos}`, red.current, "mn-mucho");
      if (van.length === 4) {
        setLlega(e.peces[sel[0]].c);
        alaCesta(van, e.peces[sel[0]].c);
      }
      luego(van.length ? 1340 : 0, () => suena.bien(antes.hechas * 2));
      if (e.fin === 1) luego(1600, desborda);
      di(tf("Cesta llena: {0}", c.nombre));
      setDice(null);
      return setSel([]);
    }
    const x = e.casi ? t("¡Casi! Tres sí van juntos") : t("Esos cuatro no van en la misma cesta");
    if (e.fin === null) mal(e.casi);
    else (suena.no(), seVan(quedan));
    setDice(x);
    di(x);
  };
  const mezcla = () => {
    const x = [...orden];
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [x[i], x[j]] = [x[j], x[i]];
    }
    suena.agua();
    guarda({ orden: x });
  };
  useEffect(() => ponPista(!acabo && e.cestas.some((c) => !c.hecha && c.ve < 3) ? () => {
    const antes = e.cestas.map((c) => c.ve);
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    const c = e.cestas.find((x, i) => x.ve > antes[i])!;
    di(c.ve === 1 ? tf("Una cesta lleva: {0}", c.nombre) : tf("Van en «{0}»: {1}", c.nombre, e.peces.filter((_, i) => marcado(i) === e.cestas.indexOf(c)).map((p) => dicho(p.w)).join(", ")));
  } : null));
  useTeclas(quieta, {
    borra: () => setSel(sel.slice(0, -1)),
    tecla(q) {
      const d = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 } as Record<string, number>)[q];
      if (d) return setCursor((x) => { const n = (x ?? -d) + d; return n >= 0 && n < libres.length ? n : x; }), true;
      if (q === " " && cursor !== null && libres[cursor] !== undefined) return toca(libres[cursor]), true;
      if (q === "Enter") return echa(), true;
    },
  });
  /** Los que ya se sabe que van juntos, por una pista: los dos primeros de esa cesta, y después los cuatro. */
  const marcado = (i: number) => { const c = e.peces[i].c, x = e.cestas[c]; return x && !x.hecha && x.ve > 1 && e.peces.flatMap((p, n) => (p.c === c ? [n] : [])).indexOf(i) < (x.ve - 1) * 2 ? c : undefined; };
  const ve = (c: number) => e.cestas[c].hecha || acabo || e.cestas[c].ve > 0;
  return (
    <div className="mn-red" ref={todo} data-fin={e.fin ?? undefined}>
      <ul className="mn-cestos" aria-label={t("Las cestas")}>
        {e.cestas.map((c, k) => (
          <li key={c.id} data-llega={llega === k || undefined} data-hecha={c.hecha || undefined} data-falto={(acabo && !c.hecha) || undefined} data-ve={ve(k) || undefined} data-tono={k}>
            <span className="rd-cesta"><img src={`${ARTE}cesta.webp`} alt="" />{c.hecha && llega !== k && <><i /><i /><i /></>}</span>
            <p data-no-traducir={ve(k) || undefined}>{ve(k) ? <b>{c.nombre}</b> : <b>{t("Cesta por descubrir")}</b>}{(c.hecha || acabo) && <><cite>{t(c.ref)}</cite><span>{e.peces.filter((p) => p.c === k).map((p) => p.w.replaceAll("\u00ad", "")).join(" · ")}</span></>}</p>
          </li>
        ))}
      </ul>
      {(!acabo || libres.some((i) => e.peces[i].c < 0)) && (
        <div className="mn-malla" ref={red} role="group" aria-label={t("Los peces")} data-no-traducir>
          {libres.filter((i) => !acabo || e.peces[i].c < 0).map((i, n) => (
            <button key={i} type="button" disabled={quieta} aria-pressed={sel.includes(i)} aria-label={marcado(i) === undefined ? undefined : tf("{0}: va en «{1}»", dicho(e.peces[i].w), e.cestas[marcado(i)!].nombre)} data-cursor={cursor === n || undefined} data-tono={marcado(i)} data-largo={largo(e.peces[i].w)} onClick={() => toca(i)} data-id={i} style={{ "--i": n, "--f": i % 7 } as React.CSSProperties} data-testid={`pez-${i}`}><span>{e.peces[i].w}</span></button>
          ))}
        </div>
      )}
      <div className="mn-abajo">
        <div className="mn-estado mn-dice"><p aria-live="polite">{dice ?? (acabo ? e.peces.some((p) => p.c < 0) ? t("Esos dos vuelven al agua: no iban en ninguna") : "" : tf("Escoge cuatro que vayan juntos · {0} de 4", sel.length))}</p><Errores van={OPORTUNIDADES[e.nivel] - e.quedan} de={OPORTUNIDADES[e.nivel]} /></div>
        <div className="mn-mandos">
          <button type="button" onClick={() => (setSel([]), suena.borra())} disabled={quieta || !sel.length}><X aria-hidden="true" /> Soltar</button>
          <button type="button" onClick={mezcla} disabled={quieta}><Shuffle aria-hidden="true" /> Mezclar</button>
          <button type="button" className="mn-si" onClick={echa} disabled={quieta || sel.length !== 4} data-testid="redes-echar">A la cesta</button>
        </div>
      </div>
    </div>
  );
}
